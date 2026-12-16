const express = require('express');
const path = require('path');

const { orders, getStatusLabel, getOrderTotal } = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/orders', function (req, res) {
  let list = orders.slice();
  if (req.query.status) {
    list = list.filter(function (o) {
      return o.status === req.query.status;
    });
  }
  const result = list.map(function (o) {
    return {
      id: o.id,
      number: o.number,
      date: o.date,
      customer: o.customer,
      status: o.status,
      statusLabel: getStatusLabel(o.status),
      itemsCount: o.items.length,
      total: getOrderTotal(o)
    };
  });
  res.json(result);
});

app.get('/api/orders/export/xlsx', async function (req, res) {
  let list = orders.slice();
  if (req.query.status) {
    list = list.filter(function (o) {
      return o.status === req.query.status;
    });
  }

  if (list.length === 0) {
    return res.status(404).json({ error: 'Заказы не найдены' });
  }

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename="orders-report.xlsx"');

  await streamOrdersExcel(list, res);
});

app.get('/api/orders/:id', function (req, res) {
  const id = Number(req.params.id);
  const order = orders.find(function (o) {
    return o.id === id;
  });
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  res.json(order);
});

app.get('/api/orders/:id/pdf', async function (req, res) {
  const id = Number(req.params.id);
  const order = orders.find(function (o) {
    return o.id === id;
  });
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }

  const verifyUrl = 'http://localhost:3000/api/orders/' + order.id;
  const filename = 'order-' + order.number + '.pdf';
  const disposition = req.query.download ? 'attachment' : 'inline';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', disposition + '; filename="' + filename + '"');

  await streamOrderPdf(order, verifyUrl, res);
});

app.listen(3000, function () {
  console.log('http://localhost:3000');
});