const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-10',
    customer: { name: 'Иванов Иван Иванович', email: 'ivanov@example.com' },
    status: 'paid',
    items: [
      { title: 'Ноутбук Lenovo ThinkPad E14 с процессором Intel Core i5 и 16 ГБ оперативной памяти', qty: 2, price: 75000 },
      { title: 'Мышь беспроводная Logitech MX Master 3S', qty: 2, price: 8900 },
      { title: 'Монитор Dell UltraSharp U2723QE 27 дюймов 4K', qty: 2, price: 42000 },
      { title: 'Клавиатура механическая Keychron K2 с подсветкой', qty: 2, price: 9500 },
      { title: 'Док-станция USB-C CalDigit TS4 Thunderbolt 4', qty: 1, price: 32000 },
      { title: 'Кабель HDMI 2.1 длиной 2 метра с поддержкой 8K', qty: 4, price: 1200 },
      { title: 'Наушники Sony WH-1000XM5 с шумоподавлением', qty: 1, price: 35000 },
      { title: 'Веб-камера Logitech Brio 4K Ultra HD', qty: 1, price: 18000 },
      { title: 'Рюкзак для ноутбука Samsonite с защитным отделением', qty: 2, price: 6500 },
      { title: 'Подставка для ноутбука алюминиевая регулируемая', qty: 2, price: 2500 },
      { title: 'Сетевой фильтр Pilot с защитой от перегрузок', qty: 3, price: 1800 },
      { title: 'Внешний SSD Samsung T7 объемом 1 ТБ', qty: 2, price: 11000 },
      { title: 'Коврик для мыши с подставкой под запястье', qty: 2, price: 900 },
      { title: 'Органайзер для кабелей набор 10 штук', qty: 3, price: 450 },
      { title: 'Освещение настольное с регулировкой яркости', qty: 2, price: 3200 },
      { title: 'Микрофон USB-конденсаторный', qty: 1, price: 12500 },
      { title: 'Картридер USB-C на несколько форматов', qty: 1, price: 2200 },
      { title: 'Чехол для ноутбука с мягкой подкладкой', qty: 2, price: 2800 },
      { title: 'Средство для чистки экранов набор', qty: 2, price: 550 },
      { title: 'Удлинитель USB-C на 4 порта', qty: 2, price: 1500 },
      { title: 'Защитная пленка для экрана ноутбука', qty: 2, price: 700 },
      { title: 'Лампа настольная LED с сенсорным управлением', qty: 1, price: 4100 },
      { title: 'Блок питания запасной для ноутбука', qty: 1, price: 5200 },
      { title: 'Сумка для документов и аксессуаров', qty: 2, price: 3300 },
      { title: 'Термопаста для процессора', qty: 1, price: 650 },
      { title: 'Набор отверток для мелкого ремонта', qty: 1, price: 1900 },
      { title: 'Салфетки микрофибра упаковка 10 штук', qty: 2, price: 320 }
    ]
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-11',
    customer: { name: 'Петрова Анна Сергеевна', email: 'petrova@example.com' },
    status: 'new',
    items: [
      { title: 'Смартфон Samsung Galaxy S24', qty: 1, price: 85000 },
      { title: 'Чехол силиконовый', qty: 1, price: 1500 },
      { title: 'Защитное стекло', qty: 1, price: 700 }
    ]
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-12',
    customer: { name: 'Сидоров Пётр Алексеевич', email: 'sidorov@example.com' },
    status: 'cancelled',
    items: [
      { title: 'Принтер лазерный HP LaserJet', qty: 1, price: 24000 },
      { title: 'Картридж для принтера', qty: 2, price: 3200 },
      { title: 'Бумага офисная A4 упаковка 500 листов', qty: 5, price: 350 }
    ]
  }
];

function getStatusLabel(status) {
  if (status === 'new') return 'Новый';
  if (status === 'paid') return 'Оплачен';
  if (status === 'cancelled') return 'Отменён';
  return status;
}

function getOrderTotal(order) {
  let sum = 0;
  for (let i = 0; i < order.items.length; i++) {
    sum += order.items[i].qty * order.items[i].price;
  }
  return sum;
}

module.exports = { orders, getStatusLabel, getOrderTotal };