
const createTodo = ({
    title,
    description = "",
    dueDate = "",
    priority = "medium"
}) => ({
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    dueDate,
    priority,
    completed: false,
    createdAt: new Date().toISOString()
});

export default createTodo;
