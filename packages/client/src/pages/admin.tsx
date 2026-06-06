import { BarChart3, DollarSign, Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

const MOCK_STATS = {
  totalRevenue: 24_837_50,
  totalOrders: 1_247,
  totalBooksSold: 3_892,
  avgOrderValue: 1_991,
  totalCustomers: 843,
  topGenres: [
    { genre: "Classic", sold: 1_204, revenue: 14_508_00 },
    { genre: "Science Fiction", sold: 892, revenue: 14_120_00 },
    { genre: "Dystopian", sold: 601, revenue: 8_277_00 },
    { genre: "Fantasy", sold: 534, revenue: 8_536_00 },
    { genre: "Romance", sold: 261, revenue: 2_607_00 },
  ],
  recentOrders: [
    { id: "ORD-A1B2C3", customer: "Alice Johnson", items: 3, total: 4_797, date: "2026-06-06" },
    { id: "ORD-D4E5F6", customer: "Bob Smith", items: 1, total: 1_799, date: "2026-06-06" },
    { id: "ORD-G7H8I9", customer: "Carol Davis", items: 2, total: 2_698, date: "2026-06-05" },
    { id: "ORD-J1K2L3", customer: "Dan Wilson", items: 4, total: 5_196, date: "2026-06-05" },
    { id: "ORD-M4N5O6", customer: "Eve Martinez", items: 2, total: 2_498, date: "2026-06-04" },
  ],
};

export function AdminPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Store performance overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">{formatPrice(MOCK_STATS.totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{MOCK_STATS.totalOrders.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Books Sold</p>
                <p className="text-2xl font-bold">{MOCK_STATS.totalBooksSold.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Customers</p>
                <p className="text-2xl font-bold">{MOCK_STATS.totalCustomers.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Sales by Genre
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_STATS.topGenres.map((g) => (
              <div key={g.genre} className="flex items-center gap-3">
                <span className="text-sm w-32 flex-shrink-0">{g.genre}</span>
                <div className="flex-1 bg-secondary rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{ width: `${(g.sold / MOCK_STATS.totalBooksSold) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-10 text-right">{g.sold}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_STATS.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate">{order.customer}</p>
                  <p className="text-muted-foreground">{order.id}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="font-medium">{formatPrice(order.total)}</p>
                  <p className="text-muted-foreground">{order.items} item{order.items !== 1 ? "s" : ""}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}