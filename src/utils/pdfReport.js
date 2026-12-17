import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { captureChartImage } from "./pdfChart";


const now = new Date();

const getDayName=(date)=>
    date.toLocaleDateString("en-US",{weekday:"long"});

const getMonthName=(date)=>
    date.toLocaleDateString("en-US",{month:"long"});

const getWeekOfMonth=(date)=>{
    const firstDay=new Date(date.getFullYear(), date.getMonth(),1)
    return Math.ceil((date.getDate() + firstDay.getDay())/7);
};
const generatePDF = async (groups, title, chartRefs) => {
  const doc = new jsPDF();
  doc.text(title, 14, 15);

  let y = 25;

  for (const [label, todos] of Object.entries(groups)) {
    if (todos.length === 0) continue;

    // 🔹 Section title
    doc.text(label, 14, y);
    y += 5;

    // 🔹 Chart for THIS section
    const chartEl = chartRefs[label];
    if (chartEl) {
      const image = await captureChartImage({ current: chartEl });
      doc.addImage(image, "PNG", 30, y, 150, 80);
      y += 90;
    }
    if (y > 220) {
        doc.addPage();
        y = 20;
        }


    // 🔹 Table for THIS section
    autoTable(doc, {
      startY: y,
      head: [["Task", "Due", "Status", "Created At"]],
      body: todos.map(t => {
        const dueDate = new Date(t.dueAt);
        const createdDate = new Date(t.id);

        const status = t.completed
          ? "Completed"
          : dueDate < now
          ? "Missed"
          : "Pending";

        return [
          t.text,
          dueDate.toLocaleString(),
          status,
          createdDate.toLocaleString()
        ];
      })
    });

    y = doc.lastAutoTable.finalY + 15;
  }

  doc.save(`${title}.pdf`);
};



export const downloadTodayPDF = (todos,charts) => {
  const groups = {
    "Today": todos
  };

  generatePDF(groups, "Today Report",charts);
};

export const downloadWeeklyPDF = (groups, charts) => {
  generatePDF(groups, "Weekly Report", charts);
};

export const downloadMonthlyPDF = (groups, charts) => {
  generatePDF(groups, "Monthly Report", charts);
};

export const downloadYearlyPDF = (groups, charts) => {
  generatePDF(groups, "Yearly Report", charts);
};

