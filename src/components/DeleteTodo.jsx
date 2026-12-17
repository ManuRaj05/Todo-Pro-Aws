function DeleteTodo({ id, deleteTodo }) {
    return (
        <button
            className="delete-btn"
            onClick={() => { deleteTodo(id) }}
            title="Delete Task"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
            >
                <path d="M3 6h18v2H3V6zm2 4h14v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V10zm5 2v9h2v-9h-2zm4 0v9h2v-9h-2zM9 4V2h6v2h5v2H4V4h5z" />
            </svg>
        </button>
    )
}
export default DeleteTodo