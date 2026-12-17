export function useReport(todos, reportRange, now) {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

    const startOfMonth = new Date(
        startOfToday.getFullYear(),
        startOfToday.getMonth(),
        1
    );

    const startOfYear = new Date(
        startOfToday.getFullYear(),
        0,
        1
    );

    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const endOfMonth = new Date(
        startOfToday.getFullYear(),
        startOfToday.getMonth() + 1,
        1
    );

    const endOfYear = new Date(
        startOfToday.getFullYear() + 1,
        0,
        1
    );

    const isInRange = (todo) => {
        const dueAt = new Date(todo.dueAt);

        // Cap all future-looking reports to "Today" to prevent showing future tasks
        // (Performance Report = What have I done so far?)

        if (reportRange === "today") {
            return dueAt >= startOfToday && dueAt < endOfToday;
        }
        if (reportRange === "week") {
            // Start of week -> End of Today
            return dueAt >= startOfWeek && dueAt < endOfToday;
        }
        if (reportRange === "month") {
            // Start of month -> End of Today
            return dueAt >= startOfMonth && dueAt < endOfToday;
        }
        if (reportRange === "year") {
            return dueAt >= startOfYear && dueAt < endOfToday;
        }
        return true;
    };

    const getReportPriority = (todo) => {
        const isOverdue = !todo.completed && new Date(todo.dueAt) < now;
        if (todo.completed) return 1;
        if (!todo.completed && !isOverdue) return 2;
        return 3;
    }

    const reportTodos = todos.filter(isInRange);

    const sortedReportTodos = [...reportTodos].sort(
        (a, b) => getReportPriority(a) - getReportPriority(b)
    );

    const reportCompleted = reportTodos.filter(t => t.completed).length;

    const reportMissed = reportTodos.filter(t => !t.completed && new Date(t.dueAt) < now).length;

    const reportPending = reportTodos.filter(t => !t.completed && new Date(t.dueAt) >= now).length;

    const groupBy = (keyFn) => {
        const groups = {};
        reportTodos.forEach(todo => {
            const key = keyFn(todo);
            if (!groups[key]) groups[key] = [];
            groups[key].push(todo);
        });
        return groups;
    }

    let breakdown = null;

    if (reportRange === "week") {
        breakdown = groupBy(todo => {
            const d = new Date(todo.dueAt);
            return d.toLocaleDateString(undefined, {
                weekday: "short",
                day: "numeric",
                month: "short"
            });
        });
    }
    if (reportRange === "month") {
        breakdown = groupBy(todo => {
            const d = new Date(todo.dueAt);
            const week = Math.ceil(d.getDate() / 7);

            const start = (week - 1) * 7 + 1;
            const end = Math.min(week * 7, new Date(
                d.getFullYear(),
                d.getMonth() + 1,
                0
            ).getDate());

            return `Week ${week} (${start}–${end})`;
        });
    }

    if (reportRange === "year") {
        breakdown = groupBy(todo => {
            const d = new Date(todo.dueAt);
            return d.toLocaleString("default", {
                month: "long",
                year: "numeric"
            });
        });
    }

    return {
        reportTodos,
        sortedReportTodos,
        reportCompleted,
        reportPending,
        reportMissed,
        breakdown
    };
}