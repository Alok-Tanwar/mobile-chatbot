// User model
class User {
  constructor(id, name, email) {
    this.id = id;
    this.name = name;
    this.email = email;
  }

  // Add model methods here
  static findAll() {
    // This would typically interact with a database
    return [];
  }

  static findById(id) {
    // This would typically interact with a database
    return null;
  }

  save() {
    // This would typically save to a database
    return this;
  }
}

module.exports = User;
