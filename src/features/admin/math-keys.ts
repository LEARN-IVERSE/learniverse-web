/**
 * Buttons of the formula dialog, grouped for grade-9 maths.
 * `insert` is MathLive input: `#@` takes the selection, `#0` / `#?` are boxes to fill.
 * `face` is how the button looks (KaTeX).
 */
export type MathKey = { title: string; face: string; insert: string };
export type MathKeyGroup = { name: string; keys: MathKey[] };

export const MATH_KEYS: MathKeyGroup[] = [
  {
    name: "Số & phép tính",
    keys: [
      { title: "Phân số", face: "\\frac{a}{b}", insert: "\\frac{#@}{#?}" },
      { title: "Căn bậc hai", face: "\\sqrt{x}", insert: "\\sqrt{#0}" },
      { title: "Căn bậc ba", face: "\\sqrt[3]{x}", insert: "\\sqrt[3]{#0}" },
      { title: "Lũy thừa", face: "x^{n}", insert: "#@^{#?}" },
      { title: "Chỉ số dưới", face: "x_{n}", insert: "#@_{#?}" },
      { title: "Nhân", face: "\\times", insert: "\\times" },
      { title: "Chia", face: "\\div", insert: "\\div" },
      { title: "Cộng trừ", face: "\\pm", insert: "\\pm" },
      { title: "Giá trị tuyệt đối", face: "|x|", insert: "\\left|#0\\right|" },
      { title: "Ngoặc tròn", face: "(x)", insert: "\\left(#0\\right)" },
    ],
  },
  {
    name: "So sánh",
    keys: [
      { title: "Bằng", face: "=", insert: "=" },
      { title: "Khác", face: "\\ne", insert: "\\ne" },
      { title: "Nhỏ hơn", face: "<", insert: "<" },
      { title: "Lớn hơn", face: ">", insert: ">" },
      { title: "Nhỏ hơn hoặc bằng", face: "\\le", insert: "\\le" },
      { title: "Lớn hơn hoặc bằng", face: "\\ge", insert: "\\ge" },
      { title: "Xấp xỉ", face: "\\approx", insert: "\\approx" },
    ],
  },
  {
    name: "Phương trình",
    keys: [
      {
        title: "Hệ hai phương trình (ngoặc nhọn)",
        face: "\\begin{cases}\\square\\\\\\square\\end{cases}",
        insert: "\\begin{cases}#0\\\\#0\\end{cases}",
      },
      {
        title: "Hoặc (ngoặc vuông)",
        face: "\\left[\\begin{array}{l}\\square\\\\\\square\\end{array}\\right.",
        insert: "\\left[\\begin{array}{l}#0\\\\#0\\end{array}\\right.",
      },
      { title: "Delta", face: "\\Delta", insert: "\\Delta" },
      { title: "Nghiệm x₁", face: "x_1", insert: "x_1" },
      { title: "Nghiệm x₂", face: "x_2", insert: "x_2" },
      { title: "Suy ra", face: "\\Rightarrow", insert: "\\Rightarrow" },
      { title: "Tương đương", face: "\\Leftrightarrow", insert: "\\Leftrightarrow" },
    ],
  },
  {
    name: "Hình học",
    keys: [
      { title: "Góc", face: "\\widehat{ABC}", insert: "\\widehat{#0}" },
      { title: "Độ", face: "30^{\\circ}", insert: "^{\\circ}" },
      { title: "Tam giác", face: "\\triangle", insert: "\\triangle" },
      { title: "Vuông góc", face: "\\perp", insert: "\\perp" },
      { title: "Song song", face: "\\parallel", insert: "\\parallel" },
      { title: "Cung", face: "\\overset{\\frown}{AB}", insert: "\\overset{\\frown}{#0}" },
      { title: "Đoạn thẳng", face: "\\overline{AB}", insert: "\\overline{#0}" },
      { title: "Số pi", face: "\\pi", insert: "\\pi" },
    ],
  },
  {
    name: "Lượng giác",
    keys: [
      { title: "sin", face: "\\sin", insert: "\\sin" },
      { title: "cos", face: "\\cos", insert: "\\cos" },
      { title: "tan", face: "\\tan", insert: "\\tan" },
      { title: "cot", face: "\\cot", insert: "\\cot" },
    ],
  },
];
