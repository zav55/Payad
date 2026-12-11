import { describe, expect, it } from "vitest";
import { groupPK, rs, wordsEn, wordsUr, URDU_1_99, groupIban, fmtTime } from "@/lib/format";

describe("rupee formatting", () => {
  it("uses lakh and crore grouping", () => {
    expect(groupPK(999)).toBe("999");
    expect(groupPK(1000)).toBe("1,000");
    expect(groupPK(200000)).toBe("2,00,000");
    expect(groupPK(420000)).toBe("4,20,000");
    expect(groupPK(12345678)).toBe("1,23,45,678");
    expect(rs(100000)).toBe("Rs 1,00,000");
  });
});

describe("amount in words", () => {
  it("English, South Asian scale", () => {
    expect(wordsEn(200000)).toBe("Two lakh rupees only");
    expect(wordsEn(185000)).toBe("One lakh eighty-five thousand rupees only");
    expect(wordsEn(48500)).toBe("Forty-eight thousand five hundred rupees only");
    expect(wordsEn(12345678)).toBe("One crore twenty-three lakh forty-five thousand six hundred seventy-eight rupees only");
    expect(wordsEn(1)).toBe("One rupee only");
  });
  it("Urdu has all 99 numbers and reads naturally", () => {
    expect(URDU_1_99).toHaveLength(99);
    expect(wordsUr(200000)).toBe("دو لاکھ روپے");
    expect(wordsUr(350000)).toBe("تین لاکھ پچاس ہزار روپے");
    expect(wordsUr(48500)).toBe("اڑتالیس ہزار پانچ سو روپے");
  });
});

describe("misc", () => {
  it("groups IBAN in fours", () => {
    expect(groupIban("PK36SCBL0000001123456702")).toBe("PK36 SCBL 0000 0011 2345 6702");
  });
  it("formats times", () => {
    expect(fmtTime("10:00")).toBe("10:00 am");
    expect(fmtTime("00:15")).toBe("12:15 am");
    expect(fmtTime("18:30")).toBe("6:30 pm");
  });
});
