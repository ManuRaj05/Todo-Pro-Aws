import { useState, useEffect, useRef } from "react";
import "./App.css";
import TodoInput from "./components/TodoInput";
import DeleteTodo from "./components/DeleteTodo";
import { useReport } from "./hooks/useReport";
import ReportPanel from "./components/ReportPanel";
import StatsBar from "./components/StatsBar";
import { useTodos } from "./hooks/useTodos";
import {
  downloadTodayPDF,
  downloadWeeklyPDF,
  downloadMonthlyPDF,
  downloadYearlyPDF
} from "./utils/pdfReport";
import { useNotifications } from "./hooks/useNotifications";
import PieChart from "./components/PieChart";
import { captureChartImage } from "./utils/pdfChart";

function App() {
  const [todos, setTodos] = useState(() => {
    const storedTodo = localStorage.getItem("todos");
    return storedTodo ? JSON.parse(storedTodo) : [];
  });

  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editDate, setEditDate] = useState("");
  const [now, setNow] = useState(new Date());
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("none");
  const [reportRange, setReportRange] = useState("today");
  const [reportMode, setReportMode] = useState(false);
  const [sortMode, setSortMode] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(() => {
    return localStorage.getItem("notificationEnabled") === "true";
  });

  const {
    reportTodos,
    sortedReportTodos,
    reportCompleted,
    reportPending,
    reportMissed,
    breakdown
  } = useReport(todos, reportRange, now);

  const sortedTodos = useTodos(todos, filter, sortBy, now);

  const chartRef = useRef(null);
  const overallChartRef = useRef(null);
  const breakdownChartRefs = useRef({});

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    const updateNow = () => setNow(new Date());

    const now = new Date();
    const delayToNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    const timeoutId = setTimeout(() => {
      updateNow();
      const intervalId = setInterval(updateNow, 60000);
      return () => clearInterval(intervalId);
    }, delayToNextMinute);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    localStorage.setItem("notificationEnabled", notificationEnabled);
  }, [notificationEnabled]);

  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, []);

  useNotifications(todos, now, notificationEnabled);

  const addTodo = (text, dueAt) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
      dueAt,
    };
    setTodos([...todos, newTodo]);
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const toggleComplete = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const startEdit = (todo) => {
    setEditId(todo.id);
    setEditText(todo.text);
    setEditDate(todo.dueAt);
  };

  const saveEdit = (id) => {
    if (new Date(editDate) < now) return;
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, text: editText, dueAt: editDate } : todo
      )
    );
    setEditId(null);
    setEditText("");
    setEditDate("");
  };

  const getStatus = (todo, isOverdue) => {
    if (todo.completed) return "Completed";
    if (!todo.completed && !isOverdue) return "Pending";
    return "Missed";
  };

  const handleDownloadPDF = async () => {
    await new Promise((res) => setTimeout(res, 300));

    if (reportRange === "today") {
      downloadTodayPDF(reportTodos, breakdownChartRefs.current);
    }
    if (reportRange === "week") {
      downloadWeeklyPDF(
        {
          Overall: reportTodos,
          ...breakdown,
        },
        breakdownChartRefs.current
      );
    }
    if (reportRange === "month") {
      downloadMonthlyPDF(
        { Overall: reportTodos, ...breakdown },
        breakdownChartRefs.current
      );
    }
    if (reportRange === "year") {
      downloadYearlyPDF(
        { Overall: reportTodos, ...breakdown },
        breakdownChartRefs.current
      );
    }
  };

  const toggleNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Notification not supported");
      return;
    }
    if (notificationEnabled) {
      setNotificationEnabled(false);
    }
    if (!notificationEnabled) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotificationEnabled(true);
      } else {
        setNotificationEnabled(false);
      }
    }
  };

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const missedCount = todos.filter(
    (t) => !t.completed && new Date(t.dueAt) < now
  ).length;
  const pendingCount = todos.filter(
    (t) => !t.completed && new Date(t.dueAt) >= now
  ).length;

  const visibleTodos = reportMode ? sortedReportTodos : sortedTodos;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <h1>✨ Todo Pro</h1>
          <span className="current-date">
            {now.toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={toggleNotifications} className="btn-icon">
            {notificationEnabled ? "🔔 Notifications On" : "🔕 Notifications Off"}
          </button>
          <button onClick={() => setReportMode(true)} className="btn-icon btn-report">
            📊 Reports
          </button>
        </div>
      </header>

      <aside className="sidebar">
        <div className="todo-creator-card">
          <TodoInput addTodo={addTodo} />
        </div>

        <div className="filters-card">
          <h3>Filters</h3>
          <div className="filter-group">
            <button
              className={`filter-btn ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All Tasks <span className="badge">{totalCount}</span>
            </button>
            <button
              className={`filter-btn ${filter === "completed" ? "active" : ""}`}
              onClick={() => setFilter("completed")}
            >
              Completed <span className="badge">{completedCount}</span>
            </button>
            <button
              className={`filter-btn ${filter === "pending" ? "active" : ""}`}
              onClick={() => setFilter("pending")}
            >
              Pending <span className="badge">{pendingCount}</span>
            </button>
            <button
              className={`filter-btn ${filter === "missed" ? "active" : ""}`}
              onClick={() => setFilter("missed")}
            >
              Missed <span className="badge">{missedCount}</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="toolbar">
          <h2>
            {reportMode ? "Report Overview" : "My Tasks"}
          </h2>
          {!reportMode && (
            <div className="sort-controls">
              <button
                className={`btn-icon ${sortBy === "dueAsc" ? "active" : ""}`}
                onClick={() => setSortBy("dueAsc")}
              >
                Due ↑
              </button>
              <button
                className={`btn-icon ${sortBy === "dueDesc" ? "active" : ""}`}
                onClick={() => setSortBy("dueDesc")}
              >
                Due ↓
              </button>
              <button
                className={`btn-icon ${sortBy === "none" ? "active" : ""}`}
                onClick={() => setSortBy("none")}
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {reportMode ? (
          null
        ) : (
          <ul className="todo-list">
            {visibleTodos.length === 0 && (
              <li style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                No tasks found. Add a new task to get started!
              </li>
            )}
            {visibleTodos.map((todo) => {
              const isOverdue = !todo.completed && new Date(todo.dueAt) < now;
              const status = getStatus(todo, isOverdue);

              let priorityClass = "priority-normal";
              if (isOverdue) priorityClass = "priority-high";
              if (!todo.completed && !isOverdue) priorityClass = "priority-medium";

              return (
                <li
                  key={todo.id}
                  className={`todo-item ${todo.completed ? "completed" : ""} ${isOverdue ? "overdue" : ""} ${priorityClass}`}
                >
                  <div className="checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={todo.completed}
                      disabled={isOverdue}
                      onChange={() => toggleComplete(todo.id)}
                    />
                  </div>

                  <div className="todo-content">
                    {editId === todo.id ? (
                      <div className="edit-form-container">
                        <div className="input-group">
                          <label>Task Name</label>
                          <input
                            className="edit-input"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            placeholder="Task Name"
                          />
                        </div>

                        <div className="input-group">
                          <label>Due Date</label>
                          <input
                            type="datetime-local"
                            className="edit-input"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                          />
                        </div>

                        <div className="edit-actions">
                          <button className="btn-save" onClick={() => saveEdit(todo.id)}>
                            Save Changes
                          </button>
                          <button className="btn-cancel" onClick={() => setEditId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="todo-text">{todo.text}</div>
                        <div className="todo-meta">
                          <span className="todo-due-date">
                            🕒 {new Date(todo.dueAt).toLocaleString()}
                          </span>
                          <span className={`todo-status ${status.toLowerCase()}`}>
                            {status}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {editId !== todo.id && (
                    <div className="todo-actions">
                      <button
                        className="action-btn"
                        onClick={() => startEdit(todo)}
                        disabled={todo.completed || isOverdue}
                        title="Edit Task"
                      >
                        ✏️
                      </button>
                      <DeleteTodo id={todo.id} deleteTodo={deleteTodo} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {reportMode && (
        <div className="report-overlay">
          <div className="report-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Performance Report</h2>
              <button className="btn-icon" onClick={() => setReportMode(false)}>
                ❌ Close Report
              </button>
            </div>

            <ReportPanel
              reportRange={reportRange}
              setReportRange={setReportRange}
              onExit={() => setReportMode(false)}
              onDownload={handleDownloadPDF}
            />

            <div style={{ marginTop: '20px' }}>
              <StatsBar
                completed={reportCompleted}
                pending={reportPending}
                missed={reportMissed}
              />
            </div>

            <div className="report-charts">
              <div className="chart-section">
                <div className="chart-title">Overall Progress</div>
                <div ref={(el) => (breakdownChartRefs.current["Overall"] = el)} style={{ display: 'flex', justifyContent: 'center' }}>
                  <PieChart
                    completed={reportCompleted}
                    pending={reportPending}
                    missed={reportMissed}
                  />
                </div>
                {/* Overall Task Table */}
                <div className="report-table-container">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Task</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedReportTodos.map(todo => {
                        const isOverdue = !todo.completed && new Date(todo.dueAt) < now;
                        const status = todo.completed ? 'Completed' : (isOverdue ? 'Missed' : 'Pending');
                        const statusClass = todo.completed ? 'completed' : (isOverdue ? 'missed' : 'pending');

                        return (
                          <tr key={todo.id}>
                            <td style={{ fontWeight: 500 }}>{todo.text}</td>
                            <td>{new Date(todo.dueAt).toLocaleString()}</td>
                            <td>
                              <span className={`status-badge ${statusClass}`}>{status}</span>
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>
                              {new Date(todo.id).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {breakdown &&
                Object.entries(breakdown).map(([label, todos]) => {
                  const completed = todos.filter((t) => t.completed).length;
                  const missed = todos.filter(
                    (t) => !t.completed && new Date(t.dueAt) < now
                  ).length;
                  const pending = todos.filter(
                    (t) => !t.completed && new Date(t.dueAt) >= now
                  ).length;

                  if (completed + pending + missed === 0) return null;

                  return (
                    <div key={label} className="breakdown-section">
                      <h4>{label}</h4>
                      <div
                        ref={(el) => (breakdownChartRefs.current[label] = el)}
                        style={{ display: 'flex', justifyContent: 'center' }}
                      >
                        <PieChart
                          completed={completed}
                          pending={pending}
                          missed={missed}
                        />
                      </div>
                      <div className="report-table-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>Task</th>
                              <th>Due Date</th>
                              <th>Status</th>
                              <th>Created At</th>
                            </tr>
                          </thead>
                          <tbody>
                            {todos.map(todo => {
                              const isOverdue = !todo.completed && new Date(todo.dueAt) < now;
                              const status = todo.completed ? 'Completed' : (isOverdue ? 'Missed' : 'Pending');
                              const statusClass = todo.completed ? 'completed' : (isOverdue ? 'missed' : 'pending');

                              return (
                                <tr key={todo.id}>
                                  <td style={{ fontWeight: 500 }}>{todo.text}</td>
                                  <td>{new Date(todo.dueAt).toLocaleString()}</td>
                                  <td>
                                    <span className={`status-badge ${statusClass}`}>{status}</span>
                                  </td>
                                  <td style={{ color: 'var(--text-secondary)' }}>
                                    {new Date(todo.id).toLocaleString()}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
