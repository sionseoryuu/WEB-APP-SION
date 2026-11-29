import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';

export const CAT = {
  sale: 'Penjualan', service: 'Jasa / Freelance', stock: 'Pembelian Stok', payroll: 'Gaji Karyawan',
  ops: 'Sewa & Operasional', remit: 'Setoran Potongan Gaji', stockLoss: 'Selisih Stok', asset: 'Pembelian Aset Tetap',
};
export const n = (v) => Number(v) || 0;
export const newId = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
export const OPEN = '0000-00-00';
export const DEFAULT_POS = { shopName:'', address:'', phone:'', footer:'Terima kasih sudah berbelanja!', taxPct:0, taxLabel:'PPN', methods:[{name:'Tunai',accountId:''},{name:'QRIS',accountId:''},{name:'Transfer',accountId:''}] };
export const isBiz = (data) => data?.profile?.ledgerType === 'business';
export const bizData = (data) => ({ products:data.products||[], sales:data.sales||[], employees:data.employees||[], payrolls:data.payrolls||[], stockMoves:data.stockMoves||[], assets:data.assets||[], pos:{...DEFAULT_POS,...(data.pos||{}),methods:data.pos?.methods?.length?data.pos.methods:DEFAULT_POS.methods} });
export const withBizCategories = (d) => { const inc=new Set(d.customIncomeCategories||[]), exp=new Set(d.customExpenseCategories||[]); [CAT.sale,CAT.service].forEach(c=>inc.add(c)); [CAT.stock,CAT.payroll,CAT.ops,CAT.remit,CAT.stockLoss,CAT.asset].forEach(c=>exp.add(c)); return {...d,customIncomeCategories:[...inc],customExpenseCategories:[...exp]}; };
export const methodAccount = (data, method) => { const m=bizData(data).pos.methods.find(x=>x.name===method); const id=m?.accountId; return data.accounts.find(a=>a.id===id)?.id || data.accounts[0]?.id || ''; };
export const nextInvoiceNo = (sales,date) => { const ymd=date.replace(/-/g,'').slice(2), count=sales.filter(s=>s.date===date).length+1; return `INV-${ymd}-${String(count).padStart(3,'0')}`; };
export const monthRange = (key) => { const [y,m]=key.split('-').map(Number), last=new Date(y,m,0).getDate(); return {from:`${key}-01`,to:`${key}-${String(last).padStart(2,'0')}`}; };
export const thisMonthKey = () => todayYmd().slice(0,7);
export const rp = (v) => `Rp ${Math.round(n(v)).toLocaleString('id-ID')}`;
