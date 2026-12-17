export function useTodos(todos, filter, sortBy, now) {
  const filteredTodos = todos.filter((todo) => {
    const isOverdue =
      !todo.completed && new Date(todo.dueAt) < now;

    if (filter === "all") return true;
    if (filter === "completed") return todo.completed;
    if (filter === "pending") return !todo.completed && !isOverdue;
    if (filter === "missed") return isOverdue;

    return true;
  });

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === "dueAsc") {
      return new Date(a.dueAt) - new Date(b.dueAt);
    }
    if (sortBy === "dueDesc") {
      return new Date(b.dueAt) - new Date(a.dueAt);
    }
    return 0;
  });

  return sortedTodos;
}
