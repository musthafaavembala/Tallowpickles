import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminCustomersPage() {
  const { customers, orders } = useStore();
  const [search, setSearch] = useState('');

  const filtered = customers.filter(
    (c) =>
      !search.trim() ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">
            Manage Customers
          </h1>
          <p className="text-sm text-[#4A443F]">
            Registered TELLOW customer profiles and purchase history summary.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E7DEC9] text-xs font-bold text-[#3B2314]">
          <Users className="w-4 h-4 text-[#C89B3C]" />
          {customers.length} Customers
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4">
        <div className="relative max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
          />
          <Search className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF6F0] border-b border-[#E7DEC9] text-[#3B2314]">
              <tr>
                <th className="p-4 font-bold">Customer</th>
                <th className="p-4 font-bold">Email</th>
                <th className="p-4 font-bold">Phone</th>
                <th className="p-4 font-bold">City</th>
                <th className="p-4 font-bold">Orders</th>
                <th className="p-4 font-bold">Total Spent</th>
                <th className="p-4 font-bold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DC]">
              {filtered.map((cust) => {
                const custOrders = orders.filter(
                  (o) => o.userId === cust.id || o.customerEmail === cust.email
                );
                const orderCount = cust.ordersCount ?? custOrders.length;
                const spent =
                  cust.totalSpent ??
                  custOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);

                return (
                  <tr key={cust.id} className="hover:bg-[#FAF6F0]/60">
                    <td className="p-4 font-bold text-[#1E1C1A]">{cust.name}</td>
                    <td className="p-4 text-[#4A443F]">{cust.email}</td>
                    <td className="p-4 text-[#4A443F]">{cust.phone || '—'}</td>
                    <td className="p-4 text-[#4A443F]">{cust.city || '—'}</td>
                    <td className="p-4 font-semibold">{orderCount}</td>
                    <td className="p-4 font-bold text-[#3B2314]">
                      {formatCurrency(spent)}
                    </td>
                    <td className="p-4 text-[#4A443F]">{formatDate(cust.createdAt)}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#4A443F]">
                    No customer records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
