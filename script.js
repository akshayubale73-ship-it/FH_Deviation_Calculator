function calculate() {
  const cal = parseFloat(document.getElementById("calOutput").value);
  const act = parseFloat(document.getElementById("actOutput").value);
  const ratioP = parseFloat(document.getElementById("ratioP").value);
  const ratioD = parseFloat(document.getElementById("ratioD").value);

  if (!cal || !act || isNaN(ratioP) || isNaN(ratioD) || ratioP <= 0 || ratioD <= 0) {
    alert("Please enter valid values for all fields.");
    return;
  }

  // --- Output % Deviation ---
  // % deviation = ((actual - calibration) / calibration) * 100
  // Example: cal=30, act=26 → ((26-30)/30)*100 = -13.33%
  const deviation = ((act - cal) / cal) * 100;

  // --- Dilution Factor from Premix:Dilutor ratio ---
  // e.g. 1:4999 → dilutionFactor = (1+4999)/1 = 5000
  // e.g. 1:1   → dilutionFactor = (1+1)/1 = 2
  const dilutionFactor = (ratioP + ratioD) / ratioP;

  // --- Iron Level (mg/kg) ---
  // Standard addition rate = 200 g premix per MT of flour
  // Iron concentration = (200 g/MT) / dilutionFactor × 1000 (convert to mg/kg)
  // Then scaled by actual vs calibration output ratio
  const targetIron = (200 / dilutionFactor) * 1000; // mg/kg at perfect calibration
  const iron = (act / cal) * targetIron;

  // --- Calibration Status ---
  // Thresholds are proportional to target iron at the given dilution factor
  const ironLow   = targetIron * (14    / 18);
  const ironHigh  = targetIron * (21.25 / 18);
  const ironMinOK = targetIron * (15.12 / 18);
  const ironMaxOK = targetIron * (20.88 / 18);

  let statusText = "";
  let statusClass = "";

  if (iron < ironLow || iron > ironHigh) {
    statusText = "Major Calibration Required";
    statusClass = "red";
  } else if (iron >= ironMinOK && iron <= ironMaxOK) {
    statusText = "No Calibration Required";
    statusClass = "green";
  } else {
    statusText = "Minor Calibration Required";
    statusClass = "yellow";
  }

  document.getElementById("deviation").innerText = deviation.toFixed(2);
  document.getElementById("iron").innerText = iron.toFixed(2);
  document.getElementById("dilutionFactor").innerText = dilutionFactor.toFixed(2) + "×";
  document.getElementById("ratioDisplay").innerText = ratioP + " : " + ratioD;

  const statusDiv = document.getElementById("status");
  statusDiv.innerText = statusText;
  statusDiv.className = "status " + statusClass;

  document.getElementById("resultsBox").style.display = "block";
}

// Allow Enter key to trigger calculation
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("input[type='number']").forEach(function (input) {
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") calculate();
    });
  });
});
