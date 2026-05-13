import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account");
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="section-title">My Profile</h1>
      <ProfileForm user={user} />
    </div>
  );
}
