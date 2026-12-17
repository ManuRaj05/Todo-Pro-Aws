import html2canvas from "html2canvas";

export const captureChartImage = async (ref) => {
  const canvas = await html2canvas(ref.current, {
    scale: 2,
    backgroundColor: "#ffffff",
  });
  return canvas.toDataURL("image/png");
};