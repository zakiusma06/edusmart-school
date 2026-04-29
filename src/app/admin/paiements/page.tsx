import { redirect } from "next/navigation";
export default function PaiementsRedirect() {
  redirect("/admin/finances");
}
