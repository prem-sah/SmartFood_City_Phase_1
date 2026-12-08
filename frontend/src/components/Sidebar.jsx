
function Sidebar({ currentPage, onNavigate }) {
  const menuItems = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "donors", icon: "🏢", label: "Donors" },
    { id: "receivers", icon: "🏠", label: "Receivers" },
    { id: "food-donations", icon: "🍱", label: "Food Donations" },
    { id: "volunteers", icon: "🚴", label: "Volunteers" },
    { id: "deliveries", icon: "🚚", label: "Deliveries" },
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon">🍲</div>
        <div>
          <h2>SmartFood</h2>
          <span>City</span>
        </div>
      </div>

      <nav>
        {menuItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={currentPage === item.id ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(item.id);
            }}
          >
            {item.icon} {item.label}
          </a>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="admin-profile">
          <div className="avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Admin</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
