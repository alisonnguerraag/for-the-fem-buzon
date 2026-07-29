import { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import logo from "./assets/logo-forthefem.png";
import "./App.css";

const topics = [
  "Menstruación",
  "Embarazo",
  "Ovulación",
  "Cambios hormonales",
  "Higiene menstrual",
  "Menopausia",
  "Desigualdad / trato médico",
  "Autocuidado",
  "Otro",
];

function App() {
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("Todos");
  const [showForm, setShowForm] = useState(false);
  const [topic, setTopic] = useState("Menstruación");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const toastTimeoutRef = useRef(null);

  const showToast = (text) => {
  setToast(text);

  if (toastTimeoutRef.current) {
    clearTimeout(toastTimeoutRef.current);
  }

    toastTimeoutRef.current = setTimeout(() => {
      setToast("");
    }, 7000);
  };

  const loadQuestions = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("questions")
      .select("id, topic, question_text, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      showToast("No se pudieron cargar las preguntas.");
      setQuestions([]);
    } else {
      setQuestions(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const filteredQuestions =
    selectedTopic === "Todos"
      ? questions
      : questions.filter((question) => question.topic === selectedTopic);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (text.trim().length < 5) {
      showToast("Escribe una pregunta un poquito más completa.");
      return;
    }

    const { error } = await supabase.from("questions").insert({
      topic,
      question_text: text.trim(),
      status: "pending",
    });

    if (error) {
      console.error(error);
      showToast("No se pudo enviar la pregunta. Inténtalo de nuevo.");
      return;
    }

    setText("");
    setTopic("Menstruación");
    setShowForm(false);
    setPendingCount((current) => current + 1);
    showToast("Tu pregunta fue enviada y será revisada antes de publicarse.");
  };

  return (
    <main className="page">
      <section className="hero">
        <div className="heroBrand">
          <img className="brandLogo" src={logo} alt="Logo de For the Fem" />
        </div>

        <h1>Pregunta sin miedo</h1>

        <p className="subtitle">
          Un buzón anónimo para compartir preguntas sobre salud femenina,
          autocuidado y bienestar.
        </p>

        <button className="primaryButton" onClick={() => setShowForm(true)}>
          + Hacer una pregunta
        </button>

        <p className="note">
          Contenido educativo. No sustituye atención médica profesional.
        </p>
      </section>

      {toast && (
        <div className="toastMessage" role="status">
          <span className="toastIcon">✓</span>

          <div>
            <strong>Aviso</strong>
            <p>{toast}</p>
          </div>

          <button
            type="button"
            className="toastCloseButton"
            onClick={() => setToast("")}
            aria-label="Cerrar aviso"
          >
            ×
          </button>
        </div>
      )}

      {pendingCount > 0 && (
        <section className="reviewBox">
          <span>{pendingCount}</span>
          <p>
            {pendingCount === 1
              ? "pregunta enviada a revisión"
              : "preguntas enviadas a revisión"}
          </p>
        </section>
      )}

      <section className="filters">
        <button
          className={selectedTopic === "Todos" ? "active" : ""}
          onClick={() => setSelectedTopic("Todos")}
        >
          Todos
        </button>

        {topics.map((item) => (
          <button
            key={item}
            className={selectedTopic === item ? "active" : ""}
            onClick={() => setSelectedTopic(item)}
          >
            {item}
          </button>
        ))}
      </section>

      <section className="questionsGrid">
        {loading ? (
          <p className="emptyState">Cargando preguntas...</p>
        ) : filteredQuestions.length > 0 ? (
          filteredQuestions.map((question) => (
            <article className="questionCard" key={question.id}>
              <span>{question.topic}</span>
              <p>{question.question_text}</p>
            </article>
          ))
        ) : (
          <p className="emptyState">Aún no hay preguntas aprobadas en este tema.</p>
        )}
      </section>

      {showForm && (
        <section className="modalBackground">
          <form className="questionForm" onSubmit={handleSubmit}>
            <button
              type="button"
              className="closeButton"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <h2>Enviar una duda</h2>
            <p>
              Este espacio es anónimo. Evita escribir nombres, teléfonos,
              direcciones o datos personales.
            </p>

            <label>
              Tema
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {topics.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Tu pregunta
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe tu duda aquí..."
                rows="5"
              />
            </label>

            <button className="primaryButton" type="submit">
              Enviar pregunta
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

export default App;