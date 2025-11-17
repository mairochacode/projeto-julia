// frontend/src/App.js
import React, { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001/clientes";

function App() {
  const [clientes, setClientes] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Carrega clientes ao abrir a página
  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setClientes(data);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validação simples
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.city
    ) {
      alert("Preencha todos os campos.");
      return;
    }

    try {
      let res;
      if (editingId) {
        // UPDATE
        res = await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        // CREATE
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Erro na requisição.");
        return;
      }

      // limpa o formulário
      setFormData({ name: "", email: "", phone: "", city: "" });
      setEditingId(null);
      fetchClientes();
    } catch (error) {
      console.error("Erro ao salvar cliente:", error);
    }
  };

  const handleEdit = (cliente) => {
    setEditingId(cliente.id);
    setFormData({
      name: cliente.name,
      email: cliente.email,
      phone: cliente.phone,
      city: cliente.city,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", phone: "", city: "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deseja realmente deletar este cliente?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Erro ao deletar.");
        return;
      }
      fetchClientes();
    } catch (error) {
      console.error("Erro ao deletar cliente:", error);
    }
  };

  return (
    <div className="container">
      <h1>Cadastro de Clientes</h1>

      <div className="form-card">
        <h2>{editingId ? "Editar Cliente" : "Novo Cliente"}</h2>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Nome</label>
            <input
              type="text"
              name="name"
              placeholder="Digite o nome"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>E-mail</label>
            <input
              type="email"
              name="email"
              placeholder="exemplo@dominio.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Telefone</label>
            <input
              type="text"
              name="phone"
              placeholder="(xx) xxxxx-xxxx"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Cidade</label>
            <input
              type="text"
              name="city"
              placeholder="Cidade"
              value={formData.city}
              onChange={handleChange}
            />
          </div>

          <div className="buttons">
            <button type="submit">
              {editingId ? "Salvar Alterações" : "Cadastrar"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="list-card">
        <h2>Lista de Clientes</h2>
        {clientes.length === 0 ? (
          <p>Nenhum cliente cadastrado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Cidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.id}</td>
                  <td>{cliente.name}</td>
                  <td>{cliente.email}</td>
                  <td>{cliente.phone}</td>
                  <td>{cliente.city}</td>
                  <td>
                    <button onClick={() => handleEdit(cliente)}>Editar</button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDelete(cliente.id)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;
