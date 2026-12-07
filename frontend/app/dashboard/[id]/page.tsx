
import EditEmployeeClient from "./EditEmployeeClient";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditEmployeeClient id={id} />;
}
