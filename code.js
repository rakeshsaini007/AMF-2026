/**
 * ==============================================================================
 * Booth Facilities Dashboard - Google Apps Script (Code.gs)
 * ==============================================================================
 * Sheet Columns Expected (10 Columns):
 * 1. विधानसभा क्षेत्र
 * 2. बूथ सं०
 * 3. बूथ का नाम
 * 4. रैम्प
 * 5. पीने का पानी
 * 6. पर्याप्त विद्युत व्यवस्था
 * 7. पर्याप्त फर्नीचर
 * 8. शौचालय
 * 9. शेड
 * 10. टिप्पणी
 * ==============================================================================
 */

const SHEET_NAME = ""; // यदि खाली है तो पहली सक्रिय शीट उपयोग होगी

function hashPasscode(salt, passcode) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ":" + passcode,
    Utilities.Charset.UTF_8
  );
  return digest.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? "0" + v : v;
  }).join("");
}

function doGet(e) {
  try {
    const params = e && e.parameter ? e.parameter : {};

    if (params.action === "adminStatus") {
      const props = PropertiesService.getScriptProperties();
      const hasHash = Boolean(props.getProperty("ADMIN_HASH") && props.getProperty("ADMIN_SALT"));
      return createJsonResponse({
        status: "success",
        adminConfigured: hasHash
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];

    if (!sheet) {
      return createJsonResponse({
        status: "error",
        message: "Sheet not found in the spreadsheet."
      });
    }

    const values = sheet.getDataRange().getValues();

    if (values.length < 2) {
      return createJsonResponse({
        status: "success",
        total: 0,
        constituencies: [],
        data: []
      });
    }

    const headers = values[0].map(h => String(h).trim());

    const findIndex = (possibleNames) => {
      return headers.findIndex(h => {
        const clean = h.toLowerCase().replace(/[\s\-_.]/g, "");
        return possibleNames.some(p => clean.includes(p.toLowerCase().replace(/[\s\-_.]/g, "")));
      });
    };

    const idxConstituency = findIndex(["विधानसभा क्षेत्र", "विधानसभा", "constituency", "ac"]);
    const idxBoothNo = findIndex(["बूथ सं", "बूथ नं", "booth no", "booth_no", "booth"]);
    const idxBoothName = findIndex(["बूथ का नाम", "मतदान केंद्र", "polling station", "booth name"]);
    const idxRamp = findIndex(["रैम्प", "रैंप", "ramp"]);
    const idxWater = findIndex(["पीने का पानी", "पेयजल", "drinking water", "water"]);
    const idxElectricity = findIndex(["पर्याप्त विद्युत", "विद्युत व्यवस्था", "बिजली", "electricity", "power"]);
    const idxFurniture = findIndex(["पर्याप्त फर्नीचर", "फर्नीचर", "furniture"]);
    const idxToilet = findIndex(["शौचालय", "टॉयलेट", "toilet"]);
    const idxShed = findIndex(["शेड", "छाया", "shed"]);
    const idxRemarks = findIndex(["टिप्पणी", "रिमार्क", "remarks", "remark", "note"]);

    const rows = [];
    const constituencySet = new Set();

    const parseStatus = (val) => {
      if (val === "" || val === null || val === undefined) return "";
      if (val === true || val === 1 || val === "1") return "उपलब्ध";
      const str = String(val).trim().toLowerCase();
      if (!str) return "";
      if (["उपलब्ध", "हाँ", "हा", "yes", "y", "ok", "true", "पूर्ण", "सत्य", "✓", "✔"].includes(str)) {
        return "उपलब्ध";
      }
      if (["कार्य प्रगति पर", "मरम्मत योग्य", "आंशिक", "partial", "repair"].includes(str)) {
        return "मरम्मत योग्य";
      }
      if (["अनुपलब्ध", "नहीं", "no", "n", "false", "शून्य", "✗", "✘", "-"].includes(str)) {
        return "अनुपलब्ध";
      }
      return String(val).trim();
    };

    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const isRowEmpty = row.every(cell => cell === "" || cell === null || cell === undefined);
      if (isRowEmpty) continue;

      const constituency = idxConstituency !== -1 && row[idxConstituency]
        ? String(row[idxConstituency]).trim()
        : (row[0] ? String(row[0]).trim() : "अन्य क्षेत्र");
      const boothNo = idxBoothNo !== -1 && row[idxBoothNo] !== "" ? String(row[idxBoothNo]).trim() : String(i);
      const boothName = idxBoothName !== -1 && row[idxBoothName] ? String(row[idxBoothName]).trim() : ("बूथ सं० " + boothNo);

      if (constituency) {
        constituencySet.add(constituency);
      }

      const ramp = idxRamp !== -1 ? parseStatus(row[idxRamp]) : "";
      const water = idxWater !== -1 ? parseStatus(row[idxWater]) : "";
      const electricity = idxElectricity !== -1 ? parseStatus(row[idxElectricity]) : "";
      const furniture = idxFurniture !== -1 ? parseStatus(row[idxFurniture]) : "";
      const toilet = idxToilet !== -1 ? parseStatus(row[idxToilet]) : "";
      const shed = idxShed !== -1 ? parseStatus(row[idxShed]) : "";
      const remarks = idxRemarks !== -1 && row[idxRemarks] !== null && row[idxRemarks] !== undefined
        ? String(row[idxRemarks]).trim()
        : "";

      const facilities = [ramp, water, electricity, furniture, toilet, shed];
      const hasExistingData = facilities.some(f => f !== "") || remarks !== "";
      const availableCount = facilities.filter(f => f === "उपलब्ध").length;

      rows.push({
        rowIndex: i + 1,
        constituency: constituency,
        boothNo: boothNo,
        boothName: boothName,
        ramp: ramp,
        water: water,
        electricity: electricity,
        furniture: furniture,
        toilet: toilet,
        shed: shed,
        remarks: remarks,
        hasExistingData: hasExistingData,
        readinessPercent: Math.round((availableCount / 6) * 100),
        isFullyEquipped: availableCount === 6,
        raw: row
      });
    }

    let filteredRows = rows;
    if (params.constituency && params.constituency !== "all") {
      filteredRows = rows.filter(r => r.constituency.toLowerCase() === params.constituency.toLowerCase());
    }

    return createJsonResponse({
      status: "success",
      sheetTitle: ss.getName(),
      lastUpdated: new Date().toISOString(),
      constituencies: Array.from(constituencySet).sort(),
      summary: {
        totalBooths: rows.length,
        totalConstituencies: constituencySet.size,
        fullyEquippedBooths: rows.filter(r => r.isFullyEquipped).length
      },
      data: filteredRows
    });
  } catch (err) {
    return createJsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

function doPost(e) {
  try {
    const postData = e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : null;
    if (!postData) {
      return createJsonResponse({ status: "error", message: "No data payload received" });
    }

    // Admin Credential Setup / Verification via ScriptProperties
    if (postData.adminAction === "setup") {
      const passcode = String(postData.passcode || "").trim();
      if (passcode.length < 6) {
        return createJsonResponse({ status: "error", message: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए" });
      }
      const props = PropertiesService.getScriptProperties();
      if (props.getProperty("ADMIN_HASH")) {
        return createJsonResponse({ status: "error", message: "Admin पासवर्ड पहले से सेट है" });
      }
      const salt = Utilities.getUuid();
      const hash = hashPasscode(salt, passcode);
      props.setProperties({ ADMIN_SALT: salt, ADMIN_HASH: hash });
      const activeSs = SpreadsheetApp.getActiveSpreadsheet();
      return createJsonResponse({
        status: "success",
        verified: true,
        sheetUrl: activeSs ? activeSs.getUrl() : ""
      });
    }

    if (postData.adminAction === "verify") {
      const passcode = String(postData.passcode || "").trim();
      const props = PropertiesService.getScriptProperties();
      const salt = props.getProperty("ADMIN_SALT");
      const savedHash = props.getProperty("ADMIN_HASH");
      if (!salt || !savedHash) {
        return createJsonResponse({ status: "error", message: "Admin पासवर्ड अभी सेट नहीं है" });
      }
      const candidateHash = hashPasscode(salt, passcode);
      if (candidateHash !== savedHash) {
        return createJsonResponse({ status: "error", verified: false, message: "गलत Admin पासवर्ड" });
      }
      const activeSs = SpreadsheetApp.getActiveSpreadsheet();
      return createJsonResponse({
        status: "success",
        verified: true,
        sheetUrl: activeSs ? activeSs.getUrl() : ""
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];

    const { boothNo, facilityKey, newStatus, rowIndex, facilities, remarks } = postData;

    if (rowIndex && rowIndex > 1) {
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const colMap = {
        ramp: ["रैम्प", "रैंप", "ramp"],
        water: ["पीने का पानी", "पेयजल", "drinking water", "water"],
        electricity: ["पर्याप्त विद्युत व्यवस्था", "विद्युत व्यवस्था", "पर्याप्त विद्युत", "electricity"],
        furniture: ["पर्याप्त फर्नीचर", "फर्नीचर", "furniture"],
        toilet: ["शौचालय", "टॉयलेट", "toilet"],
        shed: ["शेड", "छाया", "shed"],
        remarks: ["टिप्पणी", "रिमार्क", "remarks", "remark", "note"]
      };

      const findCol = (targetAliases) => {
        return headers.findIndex(h => {
          const clean = String(h).toLowerCase().replace(/[\s\-_.]/g, "");
          return targetAliases.some(p => clean.includes(p.toLowerCase().replace(/[\s\-_.]/g, "")));
        });
      };

      const checkIndices = Object.keys(colMap).map(k => findCol(colMap[k])).filter(i => i !== -1);
      const currentRowVals = sheet.getRange(rowIndex, 1, 1, sheet.getLastColumn()).getValues()[0];
      const wasExisting = checkIndices.some(idx => {
        const v = currentRowVals[idx];
        return v !== "" && v !== null && v !== undefined && String(v).trim() !== "";
      });

      if (facilityKey && newStatus !== undefined) {
        const colIdx = findCol(colMap[facilityKey] || [facilityKey]);
        if (colIdx !== -1) {
          sheet.getRange(rowIndex, colIdx + 1).setValue(newStatus);
        }
      }

      if (facilities && typeof facilities === "object") {
        const mandatoryKeys = ["ramp", "water", "electricity", "furniture", "toilet", "shed"];
        const missing = mandatoryKeys.filter(k => !facilities[k] || String(facilities[k]).trim() === "");

        if (missing.length > 0) {
          return createJsonResponse({
            status: "error",
            message: "सभी 6 सुविधाएं अनिवार्य हैं! अपूर्ण फ़ील्ड्स: " + missing.join(", ")
          });
        }

        for (const [key, val] of Object.entries(facilities)) {
          const colIdx = findCol(colMap[key] || [key]);
          if (colIdx !== -1) {
            sheet.getRange(rowIndex, colIdx + 1).setValue(val);
          }
        }
      }

      if (remarks !== undefined) {
        let colIdx = findCol(colMap.remarks);
        if (colIdx === -1) {
          const lastCol = sheet.getLastColumn();
          sheet.getRange(1, lastCol + 1).setValue("टिप्पणी");
          colIdx = lastCol;
        }
        sheet.getRange(rowIndex, colIdx + 1).setValue(remarks);
      }

      const action = wasExisting ? "update" : "save";
      return createJsonResponse({
        status: "success",
        action: action,
        message: action === "update"
          ? "बूथ सं० " + boothNo + " का डेटा सफलतापूर्वक अपडेट (Update) किया गया!"
          : "बूथ सं० " + boothNo + " का डेटा सफलतापूर्वक सुरक्षित (Save) किया गया!"
      });
    }

    return createJsonResponse({
      status: "error",
      message: "Row index or column matching failed"
    });
  } catch (err) {
    return createJsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
