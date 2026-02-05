import { useState, useEffect } from "react";

function App() {
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos ? JSON.parse(savedTodos) : [];
  });
  const [view, setView] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos && JSON.parse(savedTodos).length > 0 ? "todo" : "welcome";
  });
  const [text, setText] = useState("");
  const [editingTodo, setEditingTodo] = useState(null);
  const [dueDate, setDueDate] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [category, setCategory] = useState("Osobiste");
  const [filterCategory, setFilterCategory] = useState("Wszystkie");
  const [priority, setPriority] = useState("Średni");
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState("daily");

  // Statistics
  const totalTodos = todos.length;
  const completedTodos = todos.filter(t => t.completed).length;
  const pendingTodos = totalTodos - completedTodos;
  const overdueTodos = todos.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && !t.completed).length;

  const categories = ["Osobiste", "Praca", "Pilne", "Nauka", "Zakupy"];
  const priorities = ["Niski", "Średni", "Wysoki"];

  const addTodo = () => {
    if (!text.trim()) {
      // If text is empty, just go back to todo view
      setView("todo");
      return;
    }

    const newTodo = { 
      text, 
      dueDate, 
      category, 
      priority, 
      id: Date.now(),
      isRecurring,
      recurrenceType: isRecurring ? recurrenceType : null,
      originalId: Date.now() // For tracking recurring instances
    };

    setTodos([...todos, newTodo]);
    setText("");
    setDueDate(""); // Reset due date after adding
    setCategory("Osobiste"); // Reset category
    setPriority("Średni"); // Reset priority
    setIsRecurring(false);
    setRecurrenceType("daily");
    setView("todo");
  };

  const editTodo = (id, newText, newDueDate, newCategory, newPriority) => {
    setTodos(
      todos.map((todo) => (todo.id === id ? { ...todo, text: newText, dueDate: newDueDate, category: newCategory, priority: newPriority } : todo))
    );
    setEditingTodo(null);
  };

  const toggleTodo = (id) => {
    setTodos((todos) =>
      todos.map((t) => {
        if (t.id === id) {
          return { ...t, completed: !t.completed };
        }
        return t;
      })
    );
  };

  const dismissNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Save todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // Handle dark mode
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.className = darkMode ? 'dark' : '';
  }, [darkMode]);

  useEffect(() => {
    const checkDueDates = () => {
        const now = new Date();
        todos.forEach(todo => {
            if (todo.dueDate && new Date(todo.dueDate) <= now && !todo.completed) {
                // Check if notification already exists
                const existingNotification = notifications.find(n => n.todoId === todo.id);
                if (!existingNotification) {
                    setNotifications(prev => [...prev, {
                        id: Date.now(),
                        todoId: todo.id,
                        text: todo.text,
                        dueDate: todo.dueDate
                    }]);
                }
            }
        });
    };

    const interval = setInterval(checkDueDates, 60000); // Check every minute
    return () => clearInterval(interval);
}, [todos, notifications]);

return (
    <div className="app">
      {notifications.length > 0 && (
        <div className="notifications">
          {notifications.map(notification => (
            <div key={notification.id} className="notification">
              <div className="notification-content">
                <h3>⏰ Zadanie do wykonania!</h3>
                <p><strong>{notification.text}</strong></p>
                <p>Termin: {new Date(notification.dueDate).toLocaleString()}</p>
              </div>
              <button 
                className="notification-close" 
                onClick={() => dismissNotification(notification.id)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {view !== "welcome" && (
        <nav className="nav">
          <button onClick={() => setView("welcome")}>Witaj</button>
          <button onClick={() => setView("todo")}>Do zrobienia ({pendingTodos})</button>
          <button onClick={() => setView("done")}>Zrobione ({completedTodos})</button>
          <button onClick={() => setView("stats")}>Statystyki</button>
          <button 
            className="theme-toggle" 
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </nav>
      )}

      {view === "welcome" && (
        <section className="welcome">
          <h1>Witaj w swoim dzienniku 📝</h1>
          <p>Uporządkuj zadania i skup się na tym, co ważne.</p>
          <button className="primary" onClick={() => setView("todo")}>
            Przejdź do zadań
          </button>
        </section>
      )}

      {view === "todo" && (
        <section>
          <h2>Do zrobienia</h2>

          <div className="filters">
            <input
              type="text"
              placeholder="Szukaj zadań..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="Wszystkie">Wszystkie kategorie</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <button className="link" onClick={() => setView("add")}>
            + Dodaj nowe zadanie
          </button>

          <ul className="list">
            {todos
              .filter((t) => !t.completed)
              .filter((t) => filterCategory === "Wszystkie" || t.category === filterCategory)
              .filter((t) => t.text.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((todo) => (
              <li key={todo.id} className="item">
                <div className="todo-content">
                  <span>{todo.text}</span>
                  <div className="todo-meta">
                    <span className={`category-tag category-${todo.category.toLowerCase()}`}>{todo.category}</span>
                    <span className={`priority-tag priority-${todo.priority.toLowerCase()}`}>{todo.priority}</span>
                    <span className="due-date">Due: {todo.dueDate ? new Date(todo.dueDate).toLocaleString() : 'No due date'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleTodo(todo.id)}
                  style={{
                    marginRight: '8px',
                    padding: '4px 8px',
                    background: todo.completed ? '#10b981' : '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {todo.completed ? '✓' : '○'}
                </button>
                <button 
                  className="edit-button" 
                  onClick={() => editTodo(todo.id, prompt('Edit todo:', todo.text), prompt('Edit due date (YYYY-MM-DDTHH:MM):', todo.dueDate), prompt('Edit category:', todo.category), prompt('Edit priority (Niski/Średni/Wysoki):', todo.priority))}
                >
                  ✏️ Edytuj
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {view === "done" && (
        <section>
          <h2>Zrobione</h2>

          <button className="link" onClick={() => setView("add")}>
            Chcesz dodać nowe zadanie?
          </button>

          <ul className="list">
            {todos.filter((t) => t.completed).map((todo) => (
              <li key={todo.id} className="item done">
                <span>{todo.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {view === "stats" && (
        <section>
          <h2>Statystyki</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{totalTodos}</div>
              <div className="stat-label">Razem zadań</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-number">{pendingTodos}</div>
              <div className="stat-label">Do zrobienia</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-number">{completedTodos}</div>
              <div className="stat-label">Zrobionych</div>
            </div>
            
            <div className="stat-card overdue">
              <div className="stat-number">{overdueTodos}</div>
              <div className="stat-label">Przeterminowanych</div>
            </div>
          </div>

          <div className="stats-categories">
            <h3>Zadania wg kategorii:</h3>
            {categories.map(category => {
              const count = todos.filter(t => t.category === category).length;
              const completed = todos.filter(t => t.category === category && t.completed).length;
              return (
                <div key={category} className="category-stat">
                  <span className={`category-tag category-${category.toLowerCase()}`}>{category}</span>
                  <span>{completed}/{count} zrobionych</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {view === "add" && (
        <section className="add">
          <h2>Nowe zadanie</h2>

          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Wpisz treść zadania..."
          />
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="category-select"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="priority-select"
          >
            {priorities.map(p => (
              <option key={p} value={p}>{p} priorytet</option>
            ))}
          </select>

          <label className="recurring-checkbox">
            <input 
              type="checkbox" 
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
            />
            <span className="checkmark"></span>
            Zadanie cykliczne
          </label>

          {isRecurring && (
            <select
              value={recurrenceType}
              onChange={(e) => setRecurrenceType(e.target.value)}
              className="recurrence-select"
            >
              <option value="daily">Codziennie</option>
              <option value="weekly">Co tydzień</option>
              <option value="monthly">Co miesiąc</option>
            </select>
          )}

          <div className="actions">
            <button className="primary" onClick={addTodo}>
              Zapisz
            </button>
            <button className="secondary" onClick={() => setView("todo")}>
              Powrót
            </button>
            <button className="link" onClick={() => setView("welcome")} style={{marginTop: '10px'}}>
              ⬅️ Powrót do menu głównego
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
