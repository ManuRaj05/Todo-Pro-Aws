import { useState } from 'react'

function TodoInput({ addTodo }) {
    const [text, setText] = useState("")
    const [dueAt, setDueAt] = useState("")
    const now = new Date().toISOString().slice(0, 16)

    const addText = () => {
        if (text.trim() !== "") {
            addTodo(text, dueAt || getEndOfToday())
            setText("")
            setDueAt("")
        }
    };

    const getEndOfToday = () => {
        const d = new Date();
        d.setHours(23, 59, 59, 999);
        const pad = (n) => String(n).padStart(2, "0");

        return (
            d.getFullYear() +
            "-" +
            pad(d.getMonth() + 1) +
            "-" +
            pad(d.getDate()) +
            "T" +
            pad(d.getHours()) +
            ":" +
            pad(d.getMinutes())
        );
    };

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                addText();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
        >
            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Task</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>TASK NAME</label>
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder='What needs to be done?'
                    style={{
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: 'var(--text-primary)',
                        fontSize: '14px',
                        outline: 'none'
                    }}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>DUE DATE</label>
                <input
                    type="datetime-local"
                    value={dueAt}
                    min={now}
                    onChange={(e) => setDueAt(e.target.value)}
                    style={{
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: 'var(--text-primary)',
                        fontSize: '14px',
                        outline: 'none',
                        fontFamily: 'inherit'
                    }}
                />
            </div>

            <button type="submit" className="btn-gradient" style={{ width: '100%', marginTop: '10px' }}>
                Add Task +
            </button>
        </form>
    )
}

export default TodoInput