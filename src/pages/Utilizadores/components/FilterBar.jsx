export default function FilterBar({ search, onSearchChange, roleFilter, onRoleFilterChange, statusFilter, onStatusFilterChange, roles }) {
  return (
    <div className="filter-bar">
      <div className="filter-search-box">
        <input
          aria-label="Pesquisar utilizadores"
          placeholder="Pesquisar por nome ou email"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <select aria-label="Filtrar por função" value={roleFilter} onChange={(e) => onRoleFilterChange(e.target.value)}>
        <option value="">Todas as funções</option>
        {roles.map((role) => <option key={role.id} value={role.code}>{role.name}</option>)}
      </select>
      <select aria-label="Filtrar por estado" value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)}>
        <option value="">Todos os estados</option>
        <option value="active">Ativas</option>
        <option value="inactive">Desativadas</option>
      </select>
    </div>
  );
}
