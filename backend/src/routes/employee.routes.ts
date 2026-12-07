
import { Router } from "express";
import { randomUUID } from "crypto";
import prisma from "../utils/prisma";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

const RATING_FIELDS = [
  "behaviour",
  "workEfficiency",
  "productivity",
  "learningCapacity",
  "leadership",
  "teamwork",
  "communication",
  "problemSolving",
  "punctuality",
  "creativity",
] as const;

// GET ALL EMPLOYEES
router.get("/", authMiddleware, async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();

    const employees = await prisma.employee.findMany({
      where: search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                employeeCode: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {},
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(employees);
  } catch (error) {
    console.error("Fetch employees error:", error);

    return res.status(500).json({
      error: "Failed to fetch employees",
    });
  }
});

// GET SINGLE EMPLOYEE
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: {
        id: String(req.params.id),
      },
    });

    if (!employee) {
      return res.status(404).json({
        error: "Employee not found",
      });
    }

    return res.json(employee);
  } catch (error) {
    console.error("Fetch employee error:", error);

    return res.status(500).json({
      error: "Failed to fetch employee",
    });
  }
});

// ADD EMPLOYEE WITH AUTOMATIC EMPLOYEE CODE
router.post("/", authMiddleware, async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();

    if (!name) {
      return res.status(400).json({
        error: "Employee name is required",
      });
    }

    const technologies = Array.isArray(req.body.technologies)
      ? req.body.technologies
      : [];

    const ratings: Record<string, number> = {};

    for (const field of RATING_FIELDS) {
      const value = Number(req.body[field] ?? 0);

      if (!Number.isInteger(value) || value < 0 || value > 50) {
        return res.status(400).json({
          error: `${field} must be between 0 and 50`,
        });
      }

      ratings[field] = value;
    }

    const employee = await prisma.$transaction(async (tx) => {

      // PostgreSQL advisory lock
      // $executeRaw avoids Prisma void deserialization error
      await tx.$executeRaw`
        SELECT pg_advisory_xact_lock(73421, 1)
      `;

      // Generate next employee number
      const result = await tx.$queryRaw<Array<{ next: number }>>`
        SELECT
          COALESCE(
            MAX(CAST(SUBSTRING("employeeCode" FROM 4) AS INTEGER)),
            0
          ) + 1 AS next
        FROM "Employee"
        WHERE "employeeCode" ~ '^EMP[0-9]+$'
      `;

      const nextNumber = Number(result[0]?.next);

      if (!Number.isInteger(nextNumber) || nextNumber < 1) {
        throw new Error("Unable to generate employee code");
      }

      const employeeCode = `EMP${String(nextNumber).padStart(3, "0")}`;

      // Create employee
      return tx.employee.create({
        data: {
          id: randomUUID(),
          employeeCode,
          name,
          email: req.body.email || null,
          technologies,
          ...ratings,
          note: req.body.note || null,
          updatedAt: new Date(),
        },
      });
    });

    return res.status(201).json({
      message: "Employee added successfully",
      employee,
      employeeCode: employee.employeeCode,
    });

  } catch (error: any) {
    console.error("Add employee error:", error);

    return res.status(500).json({
      error: error.message || "Failed to add employee",
      code: error.code || null,
      details: error.meta || null,
    });
  }
});

// UPDATE EMPLOYEE
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const employee = await prisma.employee.update({
      where: {
        id: String(req.params.id),
      },
      data: req.body,
    });

    return res.json({
      message: "Employee updated successfully",
      employee,
    });

  } catch (error: any) {
    console.error("Update employee error:", error);

    return res.status(500).json({
      error: error.message || "Failed to update employee",
    });
  }
});

// DELETE EMPLOYEE
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await prisma.employee.delete({
      where: {
        id: String(req.params.id),
      },
    });

    return res.status(204).send();

  } catch (error: any) {
    console.error("Delete employee error:", error);

    return res.status(500).json({
      error: error.message || "Failed to delete employee",
    });
  }
});

export default router;
