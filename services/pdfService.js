const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');
const { getStatusLabel, getOrderTotal } = require('../data/orders');

const regularFont = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const boldFont = path.join(__dirname, '..', 'fonts', 'bold.ttf');

function formatNumber(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

async function streamOrderPdf(order, verifyUrl, res) {
  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 140, margin: 1 });

  const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });
  doc.pipe(res);

  doc.registerFont('Regular', regularFont);
  doc.registerFont('Bold', boldFont);

  function drawTableHeader(y) {
    doc.font('Bold').fontSize(10).fillColor('#000000');

    doc.rect(40, y, doc.page.width - 80, 22).fill('#eeeeee');

    doc.fillColor('#000000');
    doc.text('№', 45, y + 6, { width: 25 });
    doc.text('Наименование', 75, y + 6, { width: 250 });
    doc.text('Кол-во', 330, y + 6, { width: 50, align: 'right' });
    doc.text('Цена', 385, y + 6, { width: 75, align: 'right' });
    doc.text('Сумма', 465, y + 6, { width: 90, align: 'right' });

    return y + 24;
  }

  doc.font('Bold').fontSize(14).fillColor('#000000');
  doc.text('Счёт-накладная № ' + order.number, 40, 40, { width: 350 });

  doc.font('Regular').fontSize(10).fillColor('#333333');
  doc.text('Дата: ' + order.date, 40, 100);
  doc.text('Клиент: ' + order.customer.name, 40, 115);
  doc.text('Email: ' + order.customer.email, 40, 130);
  doc.text('Статус: ' + getStatusLabel(order.status), 40, 145);

  doc.image(qrBuffer, doc.page.width - 180, 40, { width: 140 });
  doc.font('Regular').fontSize(8).fillColor('#666666');
  doc.text('Проверить заказ', doc.page.width - 180, 185, { width: 140, align: 'center' });

  let y = 240;
  y = drawTableHeader(y);

  const bottomLimit = doc.page.height - doc.page.margins.bottom - 30;

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    const sum = item.qty * item.price;

    doc.font('Regular').fontSize(10);
    const titleHeight = doc.heightOfString(item.title, { width: 250 });
    const rowHeight = Math.max(titleHeight + 8, 22);

    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      y = doc.page.margins.top;
      y = drawTableHeader(y);
    }

    if (i % 2 === 1) {
      doc.rect(40, y - 2, doc.page.width - 80, rowHeight).fill('#f7f7f7');
    }

    doc.fillColor('#000000').font('Regular').fontSize(10);
    doc.text(String(i + 1), 45, y + 2, { width: 25 });
    doc.text(item.title, 75, y + 2, { width: 250 });
    doc.text(String(item.qty), 330, y + 2, { width: 50, align: 'right' });
    doc.text(formatNumber(item.price), 385, y + 2, { width: 75, align: 'right' });
    doc.text(formatNumber(sum), 465, y + 2, { width: 90, align: 'right' });

    doc.moveTo(40, y + rowHeight - 2).lineTo(doc.page.width - 40, y + rowHeight - 2).strokeColor('#dddddd').stroke();

    y += rowHeight;
  }

  y += 10;
  if (y + 40 > bottomLimit) {
    doc.addPage();
    y = doc.page.margins.top;
  }

  doc.font('Bold').fontSize(14).fillColor('#000000');
  doc.text('Итого: ' + formatNumber(getOrderTotal(order)) + ' ₽', 40, y, { width: doc.page.width - 80, align: 'right' });

  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.font('Regular').fontSize(9).fillColor('#666666');
    const oldMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.text(
      'Страница ' + (i + 1) + ' из ' + totalPages,
      40,
      doc.page.height - 30,
      { align: 'center', width: doc.page.width - 80, lineBreak: false }
    );
    doc.page.margins.bottom = oldMargin;
  }

  doc.end();
}

module.exports = { streamOrderPdf };