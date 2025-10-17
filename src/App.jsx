import { useState, useEffect } from 'react';
import { Trash2, Plus, CheckCircle2, Circle, Edit2, Save, X, Filter, Moon, Sun, Search, Tag, Trophy, Flame, ChevronDown, ChevronUp, PlayCircle, PauseCircle } from 'lucide-react';
import './style.css';

function App() {
  const [textTarefa, setTextTarefa] = useState("");
  const [listTarefa, setListTarefa] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [expandedTasks, setExpandedTasks] = useState({});
  const [newSubtask, setNewSubtask] = useState({});
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });

  const availableTags = ["Trabalho", "Estudos", "Pessoal", "Urgente", "Saúde", "Compras"];

  useEffect(() => {
    document.body.className = darkMode ? 'dark-mode' : '';
  }, [darkMode]);

  function addPoints(points) {
    setUserPoints(prev => {
      const newPoints = prev + points;
      const newLevel = Math.floor(newPoints / 100) + 1;
      if (newLevel > userLevel) {
        setUserLevel(newLevel);
        setTimeout(() => alert(`🎊 Level Up! Nível ${newLevel}!`), 100);
      }
      return newPoints;
    });
  }

  function checkAchievements(completed, total) {
    const newAchs = [];
    if (completed >= 1 && !achievements.includes('first')) {
      newAchs.push('first');
      setTimeout(() => alert('🎉 Conquista: 🎯 Primeira Vitória!'), 200);
    }
    if (completed >= 5 && !achievements.includes('five')) {
      newAchs.push('five');
      setTimeout(() => alert('🎉 Conquista: ⭐ Produtivo!'), 200);
    }
    if (completed >= 10 && !achievements.includes('ten')) {
      newAchs.push('ten');
      setTimeout(() => alert('🎉 Conquista: 🏆 Mestre das Tarefas!'), 200);
    }
    if (total >= 20 && !achievements.includes('organized')) {
      newAchs.push('organized');
      setTimeout(() => alert('🎉 Conquista: 📋 Super Organizado!'), 200);
    }
    if (newAchs.length > 0) {
      setAchievements(prev => [...prev, ...newAchs]);
    }
  }

  useEffect(() => {
    const total = listTarefa.length;
    const completed = listTarefa.filter(t => t.indFinished).length;
    const pending = total - completed;
    setStats({ total, completed, pending });
    checkAchievements(completed, total);
  }, [listTarefa]);

  useEffect(() => {
    let interval = null;
    if (pomodoroActive && pomodoroTime > 0) {
      interval = setInterval(() => {
        setPomodoroTime(time => time - 1);
      }, 1000);
    } else if (pomodoroTime === 0) {
      setPomodoroActive(false);
      alert('⏰ Pomodoro concluído! Hora de descansar! 🎉');
      setPomodoroTime(25 * 60);
      if (activeTaskId) {
        addPoints(50);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pomodoroActive, pomodoroTime, activeTaskId]);

  function adicionarTarefa() {
    if (!textTarefa.trim()) return;
    const newTask = {
      id: Date.now(),
      title: textTarefa,
      indFinished: false,
      priority: 'medium',
      tags: [],
      subtasks: [],
      createdAt: new Date().toLocaleString('pt-BR')
    };
    setListTarefa(old => [...old, newTask]);
    setTextTarefa("");
    addPoints(10);
  }

  function toggleFinishedTask(idTask) {
    const task = listTarefa.find(t => t.id === idTask);
    if (task && !task.indFinished) {
      addPoints(20);
    }
    setListTarefa(listTarefa.map(t => t.id === idTask ? { ...t, indFinished: !t.indFinished } : t));
  }

  function changePriority(idTask, newPriority) {
    setListTarefa(listTarefa.map(t => t.id === idTask ? { ...t, priority: newPriority } : t));
  }

  function toggleTag(idTask, tag) {
    setListTarefa(listTarefa.map(task => {
      if (task.id === idTask) {
        const tags = task.tags.includes(tag) ? task.tags.filter(t => t !== tag) : [...task.tags, tag];
        return { ...task, tags };
      }
      return task;
    }));
  }

  function addSubtask(taskId) {
    const subtaskText = newSubtask[taskId];
    if (!subtaskText || !subtaskText.trim()) return;
    setListTarefa(listTarefa.map(task => {
      if (task.id === taskId) {
        return { ...task, subtasks: [...task.subtasks, { id: Date.now(), text: subtaskText, done: false }] };
      }
      return task;
    }));
    setNewSubtask({ ...newSubtask, [taskId]: "" });
    addPoints(5);
  }

  function toggleSubtask(taskId, subtaskId) {
    setListTarefa(listTarefa.map(task => {
      if (task.id === taskId) {
        return { ...task, subtasks: task.subtasks.map(st => st.id === subtaskId ? { ...st, done: !st.done } : st) };
      }
      return task;
    }));
    addPoints(5);
  }

  function deleteSubtask(taskId, subtaskId) {
    setListTarefa(listTarefa.map(task => {
      if (task.id === taskId) {
        return { ...task, subtasks: task.subtasks.filter(st => st.id !== subtaskId) };
      }
      return task;
    }));
  }

  function deletarTask(idTask) {
    setListTarefa(listTarefa.filter(el => el.id !== idTask));
  }

  function deletarConcluidas() {
    if (stats.completed === 0) return;
    if (window.confirm('Deseja deletar todas as tarefas concluídas?')) {
      setListTarefa(listTarefa.filter(task => !task.indFinished));
    }
  }

  function deletarTodas() {
    if (listTarefa.length === 0) return;
    if (window.confirm('Deseja realmente deletar todas as tarefas?')) {
      setListTarefa([]);
    }
  }

  function toggleExpanded(taskId) {
    setExpandedTasks({ ...expandedTasks, [taskId]: !expandedTasks[taskId] });
  }

  function startPomodoro(taskId) {
    setActiveTaskId(taskId);
    setPomodoroActive(true);
    setPomodoroTime(25 * 60);
  }

  function stopPomodoro() {
    setPomodoroActive(false);
    setActiveTaskId(null);
    setPomodoroTime(25 * 60);
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function iniciarEdicao(task) {
    setEditingId(task.id);
    setEditingText(task.title);
  }

  function salvarEdicao(idTask) {
    if (!editingText.trim()) {
      alert('A tarefa não pode estar vazia!');
      return;
    }
    setListTarefa(listTarefa.map(t => t.id === idTask ? { ...t, title: editingText } : t));
    setEditingId(null);
    setEditingText("");
  }

  function cancelarEdicao() {
    setEditingId(null);
    setEditingText("");
  }

  function handleDragStart(e, task) {
    setDraggedTask(task);
    e.currentTarget.style.opacity = '0.5';
  }

  function handleDragEnd(e) {
    e.currentTarget.style.opacity = '1';
    setDraggedTask(null);
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  function handleDrop(e, targetTask) {
    e.preventDefault();
    if (!draggedTask || draggedTask.id === targetTask.id) return;
    const draggedIndex = listTarefa.findIndex(t => t.id === draggedTask.id);
    const targetIndex = listTarefa.findIndex(t => t.id === targetTask.id);
    const newList = [...listTarefa];
    newList.splice(draggedIndex, 1);
    newList.splice(targetIndex, 0, draggedTask);
    setListTarefa(newList);
  }

  const tarefasFiltradas = listTarefa
    .filter(task => {
      if (filter === "completed") return task.indFinished;
      if (filter === "pending") return !task.indFinished;
      return true;
    })
    .filter(task => selectedTag === "all" || task.tags.includes(selectedTag))
    .filter(task => !searchTerm || task.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

  return (
    <div className="app-container">
      <div className="app-header">
        <div>
          <h1 className="app-title">Minhas Tarefas</h1>
          <p className="app-subtitle">Sistema de produtividade completo</p>
        </div>
        <div className="header-actions">
          <div className="gamification-display">
            <Trophy className="trophy-icon" size={20} />
            <div>
              <p className="level-text">Nível {userLevel}</p>
              <p className="points-text">{userPoints} pts</p>
            </div>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </div>
      </div>

      {pomodoroActive && (
        <div className="pomodoro-timer">
          <div className="pomodoro-content">
            <div className="pomodoro-info">
              <Flame className="flame-icon" size={32} />
              <div>
                <p className="pomodoro-label">Modo Foco Ativo</p>
                <p className="pomodoro-time">{formatTime(pomodoroTime)}</p>
              </div>
            </div>
            <button onClick={stopPomodoro} className="btn-stop-pomodoro">
              <PauseCircle size={20} />
              Parar
            </button>
          </div>
        </div>
      )}

      <div className="stats-container">
        <div className="stat-card total">
          <p className="stat-label">Total</p>
          <p className="stat-value stat-value-blue">{stats.total}</p>
        </div>
        <div className="stat-card completed">
          <p className="stat-label">Concluídas</p>
          <p className="stat-value stat-value-green">{stats.completed}</p>
        </div>
        <div className="stat-card pending">
          <p className="stat-label">Pendentes</p>
          <p className="stat-value stat-value-orange">{stats.pending}</p>
        </div>
        <div className="stat-card achievements">
          <p className="stat-label">Conquistas</p>
          <p className="stat-value stat-value-purple">{achievements.length}</p>
        </div>
      </div>

      <div className="search-container">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar tarefas..."
          className="search-input"
        />
      </div>

      <div className="form-container">
        <input
          type="text"
          value={textTarefa}
          onChange={(e) => setTextTarefa(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && adicionarTarefa()}
          placeholder="Nova tarefa (Enter para adicionar)..."
          className="task-input"
        />
        <button onClick={adicionarTarefa} className="btn-add">
          <Plus size={20} />
          Adicionar
        </button>
      </div>
      <p className="form-hint">💡 +10 pontos por tarefa | +20 ao concluir | +5 por subtarefa</p>

      <div className="filters-container">
        <div className="filter-group">
          <span className="filter-label">Filtros:</span>
          <button onClick={() => setFilter("all")} className={`filter-btn ${filter === "all" ? "active" : ""}`}>
            Todas
          </button>
          <button onClick={() => setFilter("pending")} className={`filter-btn ${filter === "pending" ? "active" : ""}`}>
            Pendentes ({stats.pending})
          </button>
          <button onClick={() => setFilter("completed")} className={`filter-btn ${filter === "completed" ? "active" : ""}`}>
            Concluídas
          </button>
        </div>

        <div className="filter-group">
          <Tag className="tag-icon" size={18} />
          <span className="filter-label">Tags:</span>
          <button onClick={() => setSelectedTag("all")} className={`filter-btn filter-btn-small ${selectedTag === "all" ? "active" : ""}`}>
            Todas
          </button>
          {availableTags.map(tag => (
            <button key={tag} onClick={() => setSelectedTag(tag)} className={`filter-btn filter-btn-small ${selectedTag === tag ? "active" : ""}`}>
              {tag}
            </button>
          ))}
        </div>

        <div className="action-buttons">
          <button onClick={deletarConcluidas} disabled={stats.completed === 0} className="btn-clear-completed">
            Limpar Concluídas
          </button>
          <button onClick={deletarTodas} disabled={listTarefa.length === 0} className="btn-clear-all">
            Limpar Todas
          </button>
        </div>
      </div>

      <div className="task-list">
        {tarefasFiltradas.length === 0 ? (
          <div className="empty-state">
            <Filter size={64} className="empty-icon" />
            <p className="empty-text">
              {searchTerm ? "Nenhuma tarefa encontrada" : filter === "pending" ? "Nenhuma tarefa pendente! 🎉" : filter === "completed" ? "Nenhuma tarefa concluída" : "Nenhuma tarefa adicionada ainda"}
            </p>
          </div>
        ) : (
          tarefasFiltradas.map(tarefa => (
            <div
              key={tarefa.id}
              draggable
              onDragStart={(e) => handleDragStart(e, tarefa)}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, tarefa)}
              className={`task-single priority-${tarefa.priority} ${tarefa.indFinished ? "completed" : ""}`}
            >
              <button onClick={() => toggleFinishedTask(tarefa.id)} className="task-checkbox">
                {tarefa.indFinished ? <CheckCircle2 size={28} className="checkbox-checked" /> : <Circle size={28} className="checkbox-unchecked" />}
              </button>

              <div className="task-content">
                {editingId === tarefa.id ? (
                  <div className="task-edit-container">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && salvarEdicao(tarefa.id)}
                      className="task-edit-input"
                      autoFocus
                    />
                    <button onClick={() => salvarEdicao(tarefa.id)} className="btn-save">
                      <Save size={20} />
                    </button>
                    <button onClick={cancelarEdicao} className="btn-cancel">
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="task-badges">
                      <p className={`task-title ${tarefa.indFinished ? "task-title-completed" : ""}`}>
                        {tarefa.title}
                      </p>
                      <span className={`badge badge-priority-${tarefa.priority}`}>
                        {tarefa.priority === 'high' ? 'Alta' : tarefa.priority === 'low' ? 'Baixa' : 'Média'}
                      </span>
                      {tarefa.tags.map(tag => (
                        <span key={tag} className="badge badge-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="task-meta">Criada: {tarefa.createdAt}</p>
                  </>
                )}

                {expandedTasks[tarefa.id] && (
                  <div className="subtasks-container">
                    <div className="subtasks-list">
                      {tarefa.subtasks.map(subtask => (
                        <div key={subtask.id} className="subtask-item">
                          <button onClick={() => toggleSubtask(tarefa.id, subtask.id)} className="subtask-checkbox">
                            {subtask.done ? <CheckCircle2 size={18} className="subtask-checked" /> : <Circle size={18} className="subtask-unchecked" />}
                          </button>
                          <span className={`subtask-text ${subtask.done ? "subtask-text-completed" : ""}`}>
                            {subtask.text}
                          </span>
                          <button onClick={() => deleteSubtask(tarefa.id, subtask.id)} className="subtask-delete">
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="subtask-input-container">
                      <input
                        type="text"
                        value={newSubtask[tarefa.id] || ""}
                        onChange={(e) => setNewSubtask({ ...newSubtask, [tarefa.id]: e.target.value })}
                        onKeyPress={(e) => e.key === 'Enter' && addSubtask(tarefa.id)}
                        placeholder="Nova subtarefa..."
                        className="subtask-input"
                      />
                      <button onClick={() => addSubtask(tarefa.id)} className="btn-add-subtask">
                        <Plus size={16} />
                      </button>
                    </div>
                    <div className="tag-selector">
                      <span className="tag-selector-label">Tags:</span>
                      {availableTags.map(tag => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tarefa.id, tag)}
                          className={`tag-btn ${tarefa.tags.includes(tag) ? "tag-btn-active" : ""}`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="task-actions">
                <button onClick={() => toggleExpanded(tarefa.id)} className="action-btn btn-expand">
                  {expandedTasks[tarefa.id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {editingId !== tarefa.id && (
                  <>
                    <button onClick={() => iniciarEdicao(tarefa)} className="action-btn btn-edit">
                      <Edit2 size={20} />
                    </button>
                    <select
                      value={tarefa.priority}
                      onChange={(e) => changePriority(tarefa.id, e.target.value)}
                      className="priority-select"
                    >
                      <option value="high">🔴 Alta</option>
                      <option value="medium">🟡 Média</option>
                      <option value="low">🟢 Baixa</option>
                    </select>
                    {!pomodoroActive && (
                      <button onClick={() => startPomodoro(tarefa.id)} className="action-btn btn-pomodoro">
                        <PlayCircle size={20} />
                      </button>
                    )}
                    <button onClick={() => deletarTask(tarefa.id)} className="action-btn btn-delete">
                      <Trash2 size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {listTarefa.length > 0 && (
        <div className="app-footer">
          <p className="footer-text">
            {stats.completed > 0 && stats.completed === stats.total
              ? "🎉 Parabéns! Todas as tarefas concluídas!"
              : `Continue assim! ${stats.pending} ${stats.pending === 1 ? "tarefa" : "tarefas"} para concluir.`}
          </p>
          <p className="footer-hint">
            💡 Arraste e solte para reorganizar | Clique em ⌄ para expandir
          </p>
        </div>
      )}
    </div>
  );
}

export default App;