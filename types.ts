export type ProductCategory = 'อุปกรณ์สิ้นเปลือง' | 'วัสดุคอมพิวเตอร์' | 'ปริ้นเตอร์';

export type DepartmentName =
  | 'กลุ่มงานทางการแพทย์'
  | 'กลุ่มการพยาบาล'
  | 'กลุ่มงานเทคนิคการแพทย์'
  | 'กลุ่มงานประกันสุขภาพยุทธศาสตร์ฯ'
  | 'กลุ่มงานบริหาร'
  | 'กลุ่มงานทันตกรรม'
  | 'กลุ่มงานเภสัชกรรม'
  | 'กลุ่มงานจิตเวชและยาเสพติด'
  | 'กลุ่มงานอุบัติเหตุและนิติเวช'
  | 'กลุ่มงานด้านปฐมภูมิและองค์รวม PCU'
  | 'กลุ่มงานบริการผู้ป่วยนอก OPD'
  | 'กลุ่มงานบริการผู้ป่วยใน IPD'
  | 'กลุ่มงานแพทย์แผนไทย';

export interface Product {
  id: string;
  name: string;
  barcode: string;
  quantity: number;
  imageUrl: string;
  category: ProductCategory | string;
}

export interface NewProductData {
    name: string;
    barcode: string;
    quantity: number;
    category: ProductCategory;
    imageUrl?: string;
}

export type TransactionType = 'add' | 'withdraw' | 'delete';

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number;
  reason?: string;
  department?: DepartmentName;
  timestamp: string; // ISO 8601 format
}