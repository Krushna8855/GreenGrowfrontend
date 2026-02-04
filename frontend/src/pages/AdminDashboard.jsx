import AdminUsers from "../components/AdminUsers";

export default function AdminDashboard() {
  return (
    <div className="dashboard">
      <h2>Admin Panel</h2>
      <p>• Monitor farmers & buyers</p>
      <p>• Publish official agriculture updates</p>
      <p>• App analytics & moderation</p>

      <div style={{ marginTop: 24 }}>
        <AdminUsers />
      </div>
    </div>
  );
}
