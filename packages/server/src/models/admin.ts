import { User } from "./user";
import { Catalogue, NewBook } from "./catalogue";
import { Order } from "./order";
import { SalesReport } from "./salesReport";
import { InventoryRecord } from "./inventoryRecord";
import { Shipment, ShipmentStatus } from "./shipment";

export class Admin extends User{

    getRole(): "admin"{
        return 'admin';
    }

    addBook(data: NewBook){
        return Catalogue.addBook(data)
    }

    updateBook(bookId: number, data: Partial<NewBook>){
        return Catalogue.updateBook(bookId, data);
    }

    removeBook(bookId: number){
        return Catalogue.removeBook(bookId);
    }

    addCategory(name: string){
        return Catalogue.addCategory(name);
    }

    viewInventory(){
        return InventoryRecord.listAll();
    }

    updateStock(bookId: number, qty: number){
        return InventoryRecord.updateStock(bookId, qty)
    }

    viewAllOrders(){
        return Order.viewAllOrders();
    }

    viewAllPaidOrder(){
        return Order.viewAllOrders().filter((o) => o.status === "paid")
    }

    updateOrderStatus(orderId: number, status: "pending" | "paid" | "cancelled"){
        return Order.updateStatus(orderId, status);
    }

    updateShipmentStatus(shipmentId: number, status: ShipmentStatus){
        return Shipment.updateStatus(shipmentId, status)
    }

    generateSaleReport(from?: string, to?: string){
        return SalesReport.generate(from, to);
    }


}