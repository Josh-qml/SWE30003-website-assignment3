import { Link } from "react-router";
import { useLocation } from "react-router";
import { CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";

interface ReceiptState {
  orderId: string;
  items: { bookId: string; title: string; author: string; priceCents: number; quantity: number }[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function ReceiptPage() {
  const location = useLocation();
  const state = location.state as ReceiptState | null;

  if (!state) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold">No order found</h2>
        <Link to="/" className="text-sm text-muted-foreground hover:underline mt-2 block">
          Back to catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-6">
        <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-2" />
        <h1 className="text-3xl font-bold tracking-tight">Order Confirmed!</h1>
        <p className="text-muted-foreground mt-1">Thank you for your purchase</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between">
            <span>Receipt</span>
            <span className="text-sm font-normal text-muted-foreground">{state.orderId}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {state.items.map((item) => (
              <div key={item.bookId} className="flex justify-between text-sm">
                <div>
                  <span>{item.title}</span>
                  <span className="text-muted-foreground"> x{item.quantity}</span>
                </div>
                <span>{formatPrice(item.priceCents * item.quantity)}</span>
              </div>
            ))}
          </div>
          <Separator />
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatPrice(state.subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax</span>
              <span>{formatPrice(state.taxCents)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>{formatPrice(state.totalCents)}</span>
            </div>
          </div>
          <Link to="/">
            <Button className="w-full mt-4">Continue Shopping</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}