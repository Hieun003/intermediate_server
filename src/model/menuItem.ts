export interface MenuItem {
  qty: number;
  item: string;
}

export interface OrderData {
  order_id: number;
  new_menu?: MenuItem[];
}