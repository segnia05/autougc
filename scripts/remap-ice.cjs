const fs = require("fs");
const path = require("path");
const map = [
  ["#6D5CE7", "#121A2B"],
  ["#5B4ACB", "#0B1220"],
  ["#8A7BFF", "#F4F8FC"],
  ["#F0EEFF", "#EAF3FB"],
  ["#DDD8FB", "#D5E4F2"],
  ["#171717", "#0E1726"],
  ["#737373", "#5C6B7A"],
  ["#A3A3A3", "#8AA0B4"],
  ["#F7F7F5", "#F4F8FC"],
  ["#F1F1EF", "#EAF3FB"],
  ["#E7E7E4", "#E3EDF6"],
  ["#FFFFFF", "#FFFFFF"],
];
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (full.split(path.sep).includes("remotion")) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (name.endsWith(".tsx") || name.endsWith(".css")) {
      const before = fs.readFileSync(full, "utf8");
      let after = before;
      for (const [from, to] of map) after = after.split(from).join(to);
      if (after !== before) {
        fs.writeFileSync(full, after);
        console.log(full);
      }
    }
  }
}
walk(path.join(process.cwd(), "src"));
