function getHymns2(liturgicalDay) {
  var day = liturgicalDay;
  switch (day) {
    case "T25":
      day = "E6";
      break;
    case "T26":
      day = "E5";
      break;
    case "X1":
      day = "Xmas";
      break;
    case "HW-Mon":
    case "HW-Tue":
    case "HW-Wed":
      day = "Palm";
      break;
    case "EasterMon":
    case "EasterTue":
      day = "Easter";
      break;
    case "Whitmon":
    case "WhitTue":
      day = "Whitsun";
      break;
  }

  const nums = hymndirectory[day].map(x => x.number) ?? []
  const items = (nums ?? []).flatMap(x => hymntexts[x] === undefined ? [] : [hymntexts[x]]) ?? [];
  var result = "";
  if (items) result = items.map(item => `<p class="dropcap">${item}</p>`).join("");//<p style='text-align: center;'>✠&#9;✠&#9;✠</p>");

  return {"hymns": result, "multiple": items.length > 1};
}
