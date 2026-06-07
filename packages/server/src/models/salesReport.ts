import { Order } from "./order";



export interface SalesReportRecord{
    from: string;
    to: string;
    totalOrders: number;
    totalBooksSold: number;
    totalRevenue: number;
    dailySales: DailySale[];
}

interface DailySale{
    date: string;
    orders: number;
    revenue: number;
}

export class SalesReport{
    static generate(from?: string, to?: string){
        let paidOrders = Order.viewAllOrders().filter(o => o.status === "paid" || o.status === "shipped");

        if (from){
            paidOrders = paidOrders.filter(o => o.createdAt >= from);
        }

        if (to){
            const toDate = new Date(to);
            toDate.setDate(toDate.getDate() + 1);
            paidOrders = paidOrders.filter(o => o.createdAt < toDate.toISOString());
        }

        const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
        const totalBooksSold = paidOrders.flatMap(o => o.items).reduce((sum,i) => sum + i.quantity, 0);

        return{
            from: from ?? "all time",
            to: to ?? "all time",
            totalOrders: paidOrders.length,
            totalBooksSold,
            totalRevenue: Math.round(totalRevenue * 100) / 100
        }

    }

    private static daily(paidOrders: ReturnType<typeof Order.viewAllOrders>): DailySale[]{
        const map: Record<string, DailySale> = {};

        for (const order of paidOrders){
            const date = order.createdAt.slice(0, 10);

            if (!map[date])
                map[date] = {date, orders:0 , revenue:0 };

            map[date]!.orders += 1;
            map[date]!.revenue += order.total;
        }

        return Object.values(map)
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(d => ({ ...d, revenue: Math.round(d.revenue * 100) / 100}));

    }

}

