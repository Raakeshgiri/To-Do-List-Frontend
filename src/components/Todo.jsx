import axios from 'axios';
import React, { useEffect, useState } from 'react'
import todo_icon from "../assets/list-check.svg"
import tick from "../assets/tick.png"
import not_tick from "../assets/not_tick.png"
import delete_icon from "../assets/trash.svg"
import edit_icon from "../assets/update btn.svg"
import './Todo.css'

const Todo = () => {

    let [task, setTask] = useState("")
    let [data, setData] = useState([])

    let [isEditing, setIsEditing] = useState(false);
    let [editId, setEditId] = useState(null);

    let fetchData = async () => {
        let res = (await axios.get("http://localhost:3000/task")).data
        // res = res.reverse();
        setData(res)
    }

    useEffect(() => {
        fetchData()
    }, [])

    let addTask = async (e) => {
        e.preventDefault();
        if (task.trim() === "") {
            alert("Task cannot be empty!");
            return;
        }
        if (data.some(item => item.task === task)) {
            alert("Task already exists!");
            setTask("")
            return;
        }

        if (isEditing) {
            // Update task
            await axios.patch(`http://localhost:3000/task/${editId}`, { task });
            setIsEditing(false);
            setEditId(null);
        }
        else {
            await axios.post("http://localhost:3000/task", { task });
        }
        fetchData()
        setTask("")
    }

    let deleteTask = async (id) => {
        await axios.delete(`http://localhost:3000/task/${id}`)
        fetchData()
    }

    let toggle = async (id) => {
        let task = data.find((item) => item.id === id);
        await axios.patch(`http://localhost:3000/task/${id}`, { isComplete: !task.isComplete })
        fetchData()
    }

    let startEdit = (id, currentTask) => {
        setTask(currentTask);
        setIsEditing(true);
        setEditId(id);
    }

    return (
        <div className="app-container">
            <div className="todo-container">
                <div className="header">
                    <div className="header-content">
                        <img src={todo_icon} alt="todo_icon" className="header-icon" />
                        <h1 className="header-title">My Tasks</h1>
                    </div>
                    <div className="task-counter">
                        {data.filter(item => !item.isComplete).length} of {data.length} tasks
                    </div>
                </div>

                <form className="task-form" onSubmit={addTask}>
                    <div className="input-container">
                        <input
                            type="text"
                            placeholder="What needs to be done?"
                            value={task}
                            onChange={(e) => setTask(e.target.value)}
                            className="task-input"
                        />
                        <button type="submit" className="add-button">
                            {isEditing ? "Update" : "Add Task"}
                        </button>
                    </div>
                </form>

                <div className="task-list">
                    {data.length === 0 ? (
                        <div className="empty-state">
                            <p>No tasks yet. Add one above!</p>
                        </div>
                    ) : (
                        data.map((item, index) => (
                            <div key={index} className={`task-item ${item.isComplete ? 'completed' : ''}`}>
                                <div className="task-content" onClick={() => toggle(item.id)}>
                                    <div className="checkbox-container">
                                        <img
                                            src={item.isComplete ? tick : not_tick}
                                            alt="checkbox"
                                            className="checkbox-icon"
                                        />
                                    </div>
                                    <span className="task-text">{item.task}</span>
                                </div>
                                <div className="task-actions">
                                    <button
                                        onClick={() => startEdit(item.id, item.task)}
                                        className="action-btn edit-btn"
                                        title="Edit task"
                                    >
                                        <img src={edit_icon} alt="edit" className="action-icon" />
                                    </button>
                                    <button
                                        onClick={() => deleteTask(item.id)}
                                        className="action-btn delete-btn"
                                        title="Delete task"
                                    >
                                        <img src={delete_icon} alt="delete" className="action-icon" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {data.length > 0 && (
                    <div className="footer">
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${(data.filter(item => item.isComplete).length / data.length) * 100}%`
                                }}
                            ></div>
                        </div>
                        <div className="footer-stats">
                            <span className="stat">
                                ✓ {data.filter(item => item.isComplete).length} completed
                            </span>
                            <span className="stat">
                                ○ {data.filter(item => !item.isComplete).length} remaining
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Todo