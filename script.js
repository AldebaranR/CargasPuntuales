const K = 8.99e9;

const dimensionSelect = document.getElementById("dimension");
const selectedChargeSelect = document.getElementById("selectedCharge");
const chargesContainer = document.getElementById("chargesContainer");
const pointsContainer = document.getElementById("pointsContainer");
const resultsDiv = document.getElementById("results");
const interpretationDiv = document.getElementById("interpretation");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const addChargeBtn = document.getElementById("addChargeBtn");
const addPointBtn = document.getElementById("addPointBtn");
const calculateBtn = document.getElementById("calculateBtn");
const clearBtn = document.getElementById("clearBtn");

const test1DBtn = document.getElementById("test1D");
const test2DBtn = document.getElementById("test2D");
const testFieldBtn = document.getElementById("testField");

let charges = [];
let fieldPoints = [];
let lastCalculation = null;

function init() {
  charges = [
    { qMicro: 2, x: -2, y: 0 },
    { qMicro: -3, x: 2, y: 0 },
    { qMicro: 1.5, x: 0, y: 2 }
  ];

  fieldPoints = [
    { x: 0, y: 0 },
    { x: 3, y: 1 },
    { x: -3, y: -1 }
  ];

  renderInputs();
  drawEmptySystem();
}

function renderInputs() {
  renderCharges();
  renderPoints();
  renderSelectedChargeOptions();
}

function renderCharges() {
  chargesContainer.innerHTML = "";

  charges.forEach((charge, index) => {
    const row = document.createElement("div");
    row.className = "charge-row";

    row.innerHTML = `
      <div>
        <div class="charge-title">Carga ${index + 1}</div>
        <div class="form-group">
          <label>Valor q${index + 1} (μC)</label>
          <input type="number" step="any" value="${charge.qMicro}" data-type="charge-q" data-index="${index}">
        </div>
      </div>

      <div class="form-group">
        <label>Posición x (m)</label>
        <input type="number" step="any" value="${charge.x}" data-type="charge-x" data-index="${index}">
      </div>

      <div class="form-group y-field">
        <label>Posición y (m)</label>
        <input type="number" step="any" value="${charge.y}" data-type="charge-y" data-index="${index}">
      </div>

      <button class="remove-btn" data-remove-charge="${index}">Eliminar</button>
    `;

    chargesContainer.appendChild(row);
  });

  updateDimensionVisibility();
}

function renderPoints() {
  pointsContainer.innerHTML = "";

  fieldPoints.forEach((point, index) => {
    const row = document.createElement("div");
    row.className = "point-row";

    row.innerHTML = `
      <div>
        <div class="point-title">Punto ${index + 1}</div>
        <div class="form-group">
          <label>Posición x (m)</label>
          <input type="number" step="any" value="${point.x}" data-type="point-x" data-index="${index}">
        </div>
      </div>

      <div class="form-group point-y-field">
        <label>Posición y (m)</label>
        <input type="number" step="any" value="${point.y}" data-type="point-y" data-index="${index}">
      </div>

      <div></div>

      <button class="remove-btn" data-remove-point="${index}">Eliminar</button>
    `;

    pointsContainer.appendChild(row);
  });

  updateDimensionVisibility();
}

function renderSelectedChargeOptions() {
  selectedChargeSelect.innerHTML = "";

  charges.forEach((_, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `Carga ${index + 1}`;
    selectedChargeSelect.appendChild(option);
  });
}

function updateDimensionVisibility() {
  const dimension = dimensionSelect.value;
  const yFields = document.querySelectorAll(".y-field");
  const pointYFields = document.querySelectorAll(".point-y-field");

  yFields.forEach(field => {
    field.style.display = dimension === "1D" ? "none" : "flex";
  });

  pointYFields.forEach(field => {
    field.style.display = dimension === "1D" ? "none" : "flex";
  });

  if (dimension === "1D") {
    charges.forEach(c => c.y = 0);
    fieldPoints.forEach(p => p.y = 0);
  }
}

function syncDataFromInputs() {
  const inputs = document.querySelectorAll("input");

  inputs.forEach(input => {
    const index = Number(input.dataset.index);
    const value = Number(input.value);
    const type = input.dataset.type;

    if (type === "charge-q") charges[index].qMicro = value;
    if (type === "charge-x") charges[index].x = value;
    if (type === "charge-y") charges[index].y = value;

    if (type === "point-x") fieldPoints[index].x = value;
    if (type === "point-y") fieldPoints[index].y = value;
  });

  if (dimensionSelect.value === "1D") {
    charges.forEach(c => c.y = 0);
    fieldPoints.forEach(p => p.y = 0);
  }
}

function validateInputs() {
  if (charges.length < 2) {
    return "Debe haber al menos 2 cargas para calcular fuerzas.";
  }

  if (dimensionSelect.value === "2D" && charges.length < 3) {
    return "Para cumplir el caso mínimo en 2D, deben existir al menos 3 cargas.";
  }

  if (fieldPoints.length < 3) {
    return "Debes definir al menos 3 puntos para calcular el campo eléctrico.";
  }

  for (let i = 0; i < charges.length; i++) {
    const c = charges[i];

    if (!isFinite(c.qMicro) || !isFinite(c.x) || !isFinite(c.y)) {
      return `La carga ${i + 1} tiene datos no numéricos o incompletos.`;
    }

    if (c.qMicro === 0) {
      return `La carga ${i + 1} no puede tener valor cero.`;
    }
  }

  for (let i = 0; i < fieldPoints.length; i++) {
    const p = fieldPoints[i];

    if (!isFinite(p.x) || !isFinite(p.y)) {
      return `El punto ${i + 1} tiene datos no numéricos o incompletos.`;
    }
  }

  for (let i = 0; i < charges.length; i++) {
    for (let j = i + 1; j < charges.length; j++) {
      const dx = charges[i].x - charges[j].x;
      const dy = charges[i].y - charges[j].y;
      const r = Math.sqrt(dx * dx + dy * dy);

      if (r === 0) {
        return `Las cargas ${i + 1} y ${j + 1} están en la misma posición. No puede haber división entre cero.`;
      }
    }
  }

  for (let i = 0; i < fieldPoints.length; i++) {
    for (let j = 0; j < charges.length; j++) {
      const dx = fieldPoints[i].x - charges[j].x;
      const dy = fieldPoints[i].y - charges[j].y;
      const r = Math.sqrt(dx * dx + dy * dy);

      if (r === 0) {
        return `El punto ${i + 1} coincide exactamente con la posición de la carga ${j + 1}. No se puede calcular el campo ahí.`;
      }
    }
  }

  return null;
}

function microCoulombToCoulomb(qMicro) {
  return qMicro * 1e-6;
}

function calculateForceOnCharge(targetIndex, sourceIndex) {
  const target = charges[targetIndex];
  const source = charges[sourceIndex];

  const qi = microCoulombToCoulomb(target.qMicro);
  const qj = microCoulombToCoulomb(source.qMicro);

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const r = Math.sqrt(dx * dx + dy * dy);

  const factor = K * qi * qj / Math.pow(r, 3);

  const fx = factor * dx;
  const fy = factor * dy;
  const magnitude = Math.sqrt(fx * fx + fy * fy);
  const angle = Math.atan2(fy, fx) * 180 / Math.PI;

  return {
    from: sourceIndex,
    to: targetIndex,
    distance: r,
    fx,
    fy,
    magnitude,
    angle
  };
}

function calculateElectricFieldAtPoint(point) {
  let exTotal = 0;
  let eyTotal = 0;
  const contributions = [];

  charges.forEach((charge, index) => {
    const q = microCoulombToCoulomb(charge.qMicro);

    const dx = point.x - charge.x;
    const dy = point.y - charge.y;
    const r = Math.sqrt(dx * dx + dy * dy);

    const factor = K * q / Math.pow(r, 3);

    const ex = factor * dx;
    const ey = factor * dy;
    const magnitude = Math.sqrt(ex * ex + ey * ey);
    const angle = Math.atan2(ey, ex) * 180 / Math.PI;

    exTotal += ex;
    eyTotal += ey;

    contributions.push({
      chargeIndex: index,
      distance: r,
      ex,
      ey,
      magnitude,
      angle
    });
  });

  const magnitudeTotal = Math.sqrt(exTotal * exTotal + eyTotal * eyTotal);
  const angleTotal = Math.atan2(eyTotal, exTotal) * 180 / Math.PI;

  return {
    point,
    contributions,
    exTotal,
    eyTotal,
    magnitudeTotal,
    angleTotal
  };
}

function calculateSystem() {
  syncDataFromInputs();

  const validationError = validateInputs();

  if (validationError) {
    resultsDiv.innerHTML = `<div class="warning">${validationError}</div>`;
    interpretationDiv.innerHTML = `<p>No se puede interpretar el sistema hasta corregir las entradas.</p>`;
    drawEmptySystem();
    return;
  }

  const selectedIndex = Number(selectedChargeSelect.value);

  const individualForces = [];
  let fxNet = 0;
  let fyNet = 0;

  for (let i = 0; i < charges.length; i++) {
    if (i === selectedIndex) continue;

    const force = calculateForceOnCharge(selectedIndex, i);
    individualForces.push(force);

    fxNet += force.fx;
    fyNet += force.fy;
  }

  const netMagnitude = Math.sqrt(fxNet * fxNet + fyNet * fyNet);
  const netAngle = Math.atan2(fyNet, fxNet) * 180 / Math.PI;

  const fieldResults = fieldPoints.map(point => calculateElectricFieldAtPoint(point));

  lastCalculation = {
    selectedIndex,
    individualForces,
    netForce: {
      fx: fxNet,
      fy: fyNet,
      magnitude: netMagnitude,
      angle: netAngle
    },
    fieldResults
  };

  renderResults(lastCalculation);
  renderInterpretation(lastCalculation);
  drawSystem(lastCalculation);
}

function renderResults(data) {
  const selected = data.selectedIndex;

  let html = "";

  html += `
    <h3>Datos de las cargas</h3>
    <table>
      <thead>
        <tr>
          <th>Carga</th>
          <th>q (μC)</th>
          <th>q (C)</th>
          <th>x (m)</th>
          <th>y (m)</th>
          <th>Signo</th>
        </tr>
      </thead>
      <tbody>
  `;

  charges.forEach((c, i) => {
    html += `
      <tr>
        <td>q${i + 1}</td>
        <td>${format(c.qMicro)}</td>
        <td>${formatScientific(microCoulombToCoulomb(c.qMicro))}</td>
        <td>${format(c.x)}</td>
        <td>${format(c.y)}</td>
        <td>${c.qMicro > 0 ? "Positiva" : "Negativa"}</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;

  html += `
    <h3>Fuerzas individuales sobre la carga seleccionada q${selected + 1}</h3>
    <table>
      <thead>
        <tr>
          <th>Interacción</th>
          <th>Distancia r (m)</th>
          <th>Fx (N)</th>
          <th>Fy (N)</th>
          <th>|F| (N)</th>
          <th>Dirección</th>
        </tr>
      </thead>
      <tbody>
  `;

  data.individualForces.forEach(force => {
    html += `
      <tr>
        <td>q${force.to + 1} por q${force.from + 1}</td>
        <td>${format(force.distance)}</td>
        <td>${formatScientific(force.fx)}</td>
        <td>${formatScientific(force.fy)}</td>
        <td>${formatScientific(force.magnitude)}</td>
        <td>${directionText(force.fx, force.fy, force.angle)}</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;

  html += `
    <div class="result-box">
      <h3>Fuerza neta sobre q${selected + 1}</h3>
      <p><strong>Fx neta:</strong> ${formatScientific(data.netForce.fx)} N</p>
      <p><strong>Fy neta:</strong> ${formatScientific(data.netForce.fy)} N</p>
      <p><strong>Magnitud:</strong> ${formatScientific(data.netForce.magnitude)} N</p>
      <p><strong>Dirección:</strong> ${directionText(data.netForce.fx, data.netForce.fy, data.netForce.angle)}</p>
    </div>
  `;

  html += `
    <h3>Campo eléctrico en puntos definidos por el usuario</h3>
    <table>
      <thead>
        <tr>
          <th>Punto</th>
          <th>x (m)</th>
          <th>y (m)</th>
          <th>Ex total (N/C)</th>
          <th>Ey total (N/C)</th>
          <th>|E| total (N/C)</th>
          <th>Dirección</th>
        </tr>
      </thead>
      <tbody>
  `;

  data.fieldResults.forEach((field, i) => {
    html += `
      <tr>
        <td>P${i + 1}</td>
        <td>${format(field.point.x)}</td>
        <td>${format(field.point.y)}</td>
        <td>${formatScientific(field.exTotal)}</td>
        <td>${formatScientific(field.eyTotal)}</td>
        <td>${formatScientific(field.magnitudeTotal)}</td>
        <td>${directionText(field.exTotal, field.eyTotal, field.angleTotal)}</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;

  resultsDiv.innerHTML = html;
}

function renderInterpretation(data) {
  const selected = data.selectedIndex;
  const selectedCharge = charges[selected];
  const dimension = dimensionSelect.value;

  let strongestForce = data.individualForces[0];

  data.individualForces.forEach(force => {
    if (force.magnitude > strongestForce.magnitude) {
      strongestForce = force;
    }
  });

  const strongestField = data.fieldResults.reduce((max, current) => {
    return current.magnitudeTotal > max.magnitudeTotal ? current : max;
  }, data.fieldResults[0]);

  let html = `
    <p>
      El sistema se está analizando en <strong>${dimension}</strong>. La carga seleccionada es 
      <strong>q${selected + 1}</strong>, con valor de 
      <strong>${format(selectedCharge.qMicro)} μC</strong>.
    </p>
  `;

  html += `
    <p>
      La fuerza neta sobre q${selected + 1} tiene una magnitud de 
      <strong>${formatScientific(data.netForce.magnitude)} N</strong>. 
      Su dirección es <strong>${directionText(data.netForce.fx, data.netForce.fy, data.netForce.angle)}</strong>.
      Esto significa que el efecto total de todas las demás cargas empuja o atrae a la carga seleccionada
      en esa dirección resultante.
    </p>
  `;

  const sourceCharge = charges[strongestForce.from];
  const relation = selectedCharge.qMicro * sourceCharge.qMicro > 0 ? "repulsiva" : "atractiva";

  html += `
    <p>
      La interacción más intensa sobre la carga seleccionada proviene de 
      <strong>q${strongestForce.from + 1}</strong>, con una fuerza de 
      <strong>${formatScientific(strongestForce.magnitude)} N</strong>. 
      Como los signos de q${selected + 1} y q${strongestForce.from + 1} 
      ${relation === "repulsiva" ? "son iguales" : "son opuestos"}, 
      la interacción es <strong>${relation}</strong>.
    </p>
  `;

  html += `
    <p>
      El campo eléctrico más intenso se obtuvo en el punto 
      <strong>(${format(strongestField.point.x)}, ${format(strongestField.point.y)}) m</strong>, 
      con magnitud <strong>${formatScientific(strongestField.magnitudeTotal)} N/C</strong>.
      Físicamente, el campo eléctrico representa la fuerza que experimentaría una carga de prueba positiva
      colocada en ese punto.
    </p>
  `;

  html += `
    <p>
      La fuerza eléctrica disminuye cuando aumenta la distancia, porque en la Ley de Coulomb la fuerza es
      inversamente proporcional al cuadrado de la distancia. Por esa razón, las cargas más cercanas suelen
      producir efectos más grandes que las cargas lejanas.
    </p>
  `;

  html += `
    <p>
      Las fuerzas y los campos se suman vectorialmente porque tienen magnitud, dirección y sentido.
      Por ello, algunas componentes pueden reforzarse y otras pueden cancelarse parcial o totalmente.
    </p>
  `;

  interpretationDiv.innerHTML = html;
}

function drawEmptySystem() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawAxes();
  ctx.fillStyle = "#6b7280";
  ctx.font = "16px Arial";
  ctx.fillText("Agrega cargas y presiona Calcular sistema para visualizar.", 30, 40);
}

function drawSystem(data) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawAxes();

  const allObjects = [
    ...charges.map(c => ({ x: c.x, y: c.y })),
    ...fieldPoints.map(p => ({ x: p.x, y: p.y }))
  ];

  const scale = getScale(allObjects);

  fieldPoints.forEach((point, index) => {
    const field = data.fieldResults[index];
    drawFieldPoint(point, field, scale);
  });

  charges.forEach((charge, index) => {
    drawCharge(charge, index, scale);
  });

  data.individualForces.forEach(force => {
    const selectedCharge = charges[data.selectedIndex];
    drawVector(
      selectedCharge.x,
      selectedCharge.y,
      force.fx,
      force.fy,
      scale,
      "#16a34a",
      `F${force.from + 1}`
    );
  });

  const selectedCharge = charges[data.selectedIndex];

  drawVector(
    selectedCharge.x,
    selectedCharge.y,
    data.netForce.fx,
    data.netForce.fy,
    scale,
    "#f59e0b",
    "F neta"
  );

  drawTitle();
}

function drawGrid() {
  ctx.strokeStyle = "#edf2f7";
  ctx.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawAxes() {
  const origin = getOrigin();

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, origin.y);
  ctx.lineTo(canvas.width, origin.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(origin.x, 0);
  ctx.lineTo(origin.x, canvas.height);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = "13px Arial";
  ctx.fillText("x (m)", canvas.width - 50, origin.y - 8);
  ctx.fillText("y (m)", origin.x + 8, 18);
}

function drawTitle() {
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 18px Arial";
  ctx.fillText("Sistema de cargas, vectores de fuerza y campo eléctrico", 24, 30);
}

function getOrigin() {
  return {
    x: canvas.width / 2,
    y: canvas.height / 2
  };
}

function getScale(objects) {
  let maxValue = 1;

  objects.forEach(obj => {
    maxValue = Math.max(maxValue, Math.abs(obj.x), Math.abs(obj.y));
  });

  return Math.min(canvas.width, canvas.height) * 0.38 / maxValue;
}

function toCanvasCoords(x, y, scale) {
  const origin = getOrigin();

  return {
    x: origin.x + x * scale,
    y: origin.y - y * scale
  };
}

function drawCharge(charge, index, scale) {
  const pos = toCanvasCoords(charge.x, charge.y, scale);

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
  ctx.fillStyle = charge.qMicro > 0 ? "#e63946" : "#2563eb";
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(charge.qMicro > 0 ? "+" : "−", pos.x, pos.y);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 13px Arial";
  ctx.fillText(`q${index + 1}`, pos.x, pos.y + 30);

  ctx.font = "12px Arial";
  ctx.fillText(`${charge.qMicro} μC`, pos.x, pos.y + 46);

  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

function drawFieldPoint(point, field, scale) {
  const pos = toCanvasCoords(point.x, point.y, scale);

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#7c3aed";
  ctx.fill();

  ctx.fillStyle = "#4c1d95";
  ctx.font = "12px Arial";
  ctx.fillText("P", pos.x + 8, pos.y - 8);

  drawVector(
    point.x,
    point.y,
    field.exTotal,
    field.eyTotal,
    scale,
    "#7c3aed",
    "E"
  );
}

function drawVector(x, y, vx, vy, scale, color, label) {
  const start = toCanvasCoords(x, y, scale);

  const magnitude = Math.sqrt(vx * vx + vy * vy);

  if (magnitude === 0 || !isFinite(magnitude)) return;

  const ux = vx / magnitude;
  const uy = vy / magnitude;

  const visualLength = Math.min(80, 35 + Math.log10(magnitude + 1) * 12);

  const end = {
    x: start.x + ux * visualLength,
    y: start.y - uy * visualLength
  };

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  drawArrowHead(start.x, start.y, end.x, end.y, color);

  ctx.font = "bold 12px Arial";
  ctx.fillText(label, end.x + 5, end.y - 5);
}

function drawArrowHead(x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLength = 10;

  ctx.fillStyle = color;

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLength * Math.cos(angle - Math.PI / 6),
    y2 - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - headLength * Math.cos(angle + Math.PI / 6),
    y2 - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
}

function directionText(fx, fy, angle) {
  const dimension = dimensionSelect.value;

  if (dimension === "1D") {
    if (Math.abs(fx) < 1e-12) return "Sin dirección definida";
    return fx > 0 ? "Hacia la derecha" : "Hacia la izquierda";
  }

  if (Math.abs(fx) < 1e-12 && Math.abs(fy) < 1e-12) {
    return "Sin dirección definida";
  }

  return `${format(angle)}° respecto al eje x positivo`;
}

function format(value) {
  if (!isFinite(value)) return "No definido";

  if (Math.abs(value) < 1e-10) return "0";

  return Number(value).toFixed(4).replace(/\.?0+$/, "");
}

function formatScientific(value) {
  if (!isFinite(value)) return "No definido";

  if (Math.abs(value) < 1e-12) return "0";

  return Number(value).toExponential(4);
}

function addCharge() {
  charges.push({
    qMicro: 1,
    x: charges.length + 1,
    y: dimensionSelect.value === "1D" ? 0 : 1
  });

  renderInputs();
}

function addPoint() {
  fieldPoints.push({
    x: fieldPoints.length + 1,
    y: dimensionSelect.value === "1D" ? 0 : 1
  });

  renderInputs();
}

function clearAll() {
  charges = [];
  fieldPoints = [];
  lastCalculation = null;
  resultsDiv.innerHTML = "";
  interpretationDiv.innerHTML = "<p>Después de calcular el sistema, aquí aparecerá la interpretación física de los resultados.</p>";
  renderInputs();
  drawEmptySystem();
}

function loadTest1D() {
  dimensionSelect.value = "1D";

  charges = [
    { qMicro: 2, x: -1, y: 0 },
    { qMicro: -4, x: 2, y: 0 }
  ];

  fieldPoints = [
    { x: -3, y: 0 },
    { x: 0, y: 0 },
    { x: 4, y: 0 }
  ];

  renderInputs();
  calculateSystem();
}

function loadTest2D() {
  dimensionSelect.value = "2D";

  charges = [
    { qMicro: 3, x: -2, y: 1 },
    { qMicro: -2, x: 2, y: 1 },
    { qMicro: 1, x: 0, y: -2 }
  ];

  fieldPoints = [
    { x: 0, y: 0 },
    { x: 3, y: 2 },
    { x: -3, y: -2 }
  ];

  renderInputs();
  calculateSystem();
}

function loadTestField() {
  dimensionSelect.value = "2D";

  charges = [
    { qMicro: 5, x: -2, y: 0 },
    { qMicro: -5, x: 2, y: 0 },
    { qMicro: 2, x: 0, y: 2 }
  ];

  fieldPoints = [
    { x: 0, y: 0 },
    { x: 0, y: 3 },
    { x: 3, y: -1 }
  ];

  renderInputs();
  calculateSystem();
}

chargesContainer.addEventListener("input", () => {
  syncDataFromInputs();
});

pointsContainer.addEventListener("input", () => {
  syncDataFromInputs();
});

chargesContainer.addEventListener("click", event => {
  const index = event.target.dataset.removeCharge;

  if (index !== undefined) {
    charges.splice(Number(index), 1);
    renderInputs();
  }
});

pointsContainer.addEventListener("click", event => {
  const index = event.target.dataset.removePoint;

  if (index !== undefined) {
    fieldPoints.splice(Number(index), 1);
    renderInputs();
  }
});

dimensionSelect.addEventListener("change", () => {
  updateDimensionVisibility();

  if (dimensionSelect.value === "1D") {
    charges.forEach(c => c.y = 0);
    fieldPoints.forEach(p => p.y = 0);
    renderInputs();
  }
});

addChargeBtn.addEventListener("click", addCharge);
addPointBtn.addEventListener("click", addPoint);
calculateBtn.addEventListener("click", calculateSystem);
clearBtn.addEventListener("click", clearAll);

test1DBtn.addEventListener("click", loadTest1D);
test2DBtn.addEventListener("click", loadTest2D);
testFieldBtn.addEventListener("click", loadTestField);

init();