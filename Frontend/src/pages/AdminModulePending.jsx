import AdminLayout from "../components/admin/AdminLayout";

const AdminModulePending = ({ title, subtitle, moduleNote }) => {
  return (
    <AdminLayout title={title} subtitle={subtitle}>
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
          Layout Ready
        </span>
        <h2 className="mt-3 text-lg font-bold text-gray-900">{title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          {moduleNote}
        </p>
      </div>
    </AdminLayout>
  );
};

export default AdminModulePending;
