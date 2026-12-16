const ExcelJS = require('exceljs');
const { getStatusLabel, getOrderTotal } = require('../data/orders');

function autoFitColumns(sheet) {
  sheet.columns.forEach(function (column) {
    let maxLen = 10;
    column.eachCell({ includeEmpty: true }, function (cell) {
      const val = cell.value;
      let text = '';
      if (val && typeof val === 'object' && val.formula) {
        text = '0';
      } else if (val && typeof val === 'object' && val.richText) {
        text = val.richText.map(t => t.text).join('');
      } else if (val !== null && val !== undefined) {
        text = String(val);
      }
      if (text.length > maxLen) maxLen = text.length;
    });
    column.width = Math.min(maxLen + 3, 50);
  });
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Docs Service';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Сводка по заказам', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  summary.columns = [
    { header: '№', key: 'idx', width: 6 },
    { header: 'Номер заказа', key: 'number', width: 16 },
    { header: 'Дата', key: 'date', width: 12 },
    { header: 'Клиент', key: 'customer', width: 28 },
    { header: 'Статус', key: 'status', width: 14 },
    { header: 'Позиций', key: 'count', width: 10 },
    { header: 'Итоговая сумма', key: 'total', width: 18 }
  ];

  const headerRow1 = summary.getRow(1);
  headerRow1.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  headerRow1.alignment = { vertical: 'middle', horizontal: 'center' };

  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    summary.addRow({
      idx: i + 1,
      number: o.number,
      date: o.date,
      customer: o.customer.name,
      status: getStatusLabel(o.status),
      count: o.items.length,
      total: getOrderTotal(o)
    });
  }

  const totalRowIndex = orders.length + 2;
  summary.addRow([
    '',
    'ИТОГО',
    '',
    '',
    '',
    { formula: 'COUNTA(B2:B' + (orders.length + 1) + ')' },
    { formula: 'SUM(G2:G' + (orders.length + 1) + ')' }
  ]);

  const totalRow = summary.getRow(totalRowIndex);
  totalRow.font = { bold: true };

  summary.getColumn('total').numFmt = '#,##0.00 "₽"';
  summary.autoFilter = 'A1:G1';

  summary.eachRow(function (row, rowNumber) {
    row.eachCell({ includeEmpty: true }, function (cell) {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  const detail = workbook.addWorksheet('Детализация позиций', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  detail.columns = [
    { header: '№ заказа', key: 'number', width: 16 },
    { header: 'Позиция', key: 'title', width: 40 },
    { header: 'Кол-во', key: 'qty', width: 10 },
    { header: 'Цена', key: 'price', width: 14 },
    { header: 'Сумма', key: 'sum', width: 16 }
  ];

  const headerRow2 = detail.getRow(1);
  headerRow2.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  headerRow2.alignment = { vertical: 'middle', horizontal: 'center' };

  let rowIndex = 2;
  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    for (let j = 0; j < o.items.length; j++) {
      const it = o.items[j];
      detail.addRow({
        number: o.number,
        title: it.title,
        qty: Number(it.qty),
        price: Number(it.price),
        sum: { formula: 'C' + rowIndex + '*D' + rowIndex }
      });
      rowIndex++;
    }
  }

  const detailTotalIndex = rowIndex;
  detail.addRow([
    '',
    'ИТОГО',
    '',
    '',
    { formula: 'SUM(E2:E' + (detailTotalIndex - 1) + ')' }
  ]);

  const detailTotalRow = detail.getRow(detailTotalIndex);
  detailTotalRow.font = { bold: true };

  detail.getColumn('price').numFmt = '#,##0.00 "₽"';
  detail.getColumn('sum').numFmt = '#,##0.00 "₽"';
  detail.autoFilter = 'A1:E1';

  detail.eachRow(function (row) {
    row.eachCell({ includeEmpty: true }, function (cell) {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  autoFitColumns(summary);
  autoFitColumns(detail);

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel };
