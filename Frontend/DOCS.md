# 📚 Documentation Guide

Quick navigation to help you get started with this frontend project.

## 🚀 Getting Started

### New to the Project?
Start with **[SETUP.md](./SETUP.md)** - Complete step-by-step guide to:
- ✅ Install dependencies
- ✅ Configure environment variables
- ✅ Run the development server
- ✅ Understand the project structure

**Time to read: 10-15 minutes**

---

## 🔐 Authentication Setup

### Want to Understand Authentication?
Read **[AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)** for:
- 📋 Complete authentication flow
- 🔑 JWT token management
- 🔄 Automatic token refresh
- 🛡️ Protected routes
- 💻 Code examples and patterns
- 🐛 Troubleshooting tips

**Time to read: 20-30 minutes**

---

## 📖 Reference Guides

### Quick Reference
**[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Common tasks and code snippets:
- 🎯 Making API calls
- 🪝 Using custom hooks
- 🛣️ Protecting routes
- 🎨 Adding styling
- 📱 Component patterns

**Time to read: 5-10 minutes**

### Project Structure
**[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Detailed breakdown of:
- 📁 Directory organization
- 📄 File purposes and relationships
- 🏗️ Architecture patterns
- 🔌 Data flow through components

**Time to read: 15 minutes**

### API Integration
**[API_INTEGRATION.md](./API_INTEGRATION.md)** - API implementation details:
- 🌐 Base URL and endpoints
- 📡 Request/response formats
- ⚙️ Axios configuration
- 🔗 Service layer structure

**Time to read: 10-15 minutes**

---

## 📋 Installation Checklist

### Setup Complete?
Check **[INSTALLATION_COMPLETE.md](./INSTALLATION_COMPLETE.md)** for:
- ✅ Complete installation summary
- 📦 Installed packages
- 📁 Created files and directories
- ⚡ Quick start commands

**Time to read: 5 minutes**

---

## 🔗 Original API Documentation

### Backend API Spec
**[CLAUDE_FRONTEND_INTEGRATION.md](./CLAUDE_FRONTEND_INTEGRATION.md)** - Original backend API specification:
- 📡 All endpoints
- 📤 Request/response examples
- ❌ Error handling
- 🧪 cURL examples for testing

**Time to read: 15 minutes**

---

## 👨‍💻 Development Workflow

### Start Here
```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add API URL

# 3. Start development server
npm run dev

# 4. Open in browser
# http://localhost:5173
```

### Common Development Tasks

| Task | See | Command |
|------|-----|---------|
| Install packages | SETUP.md | `npm install` |
| Start dev server | SETUP.md | `npm run dev` |
| Build for production | SETUP.md | `npm run build` |
| Check code quality | SETUP.md | `npm run lint` |
| Add new page | QUICK_REFERENCE.md | Create in `src/pages/` |
| Make API call | QUICK_REFERENCE.md | Use `useQuery` + `authService` |
| Protect a route | QUICK_REFERENCE.md | Use `<ProtectedRoute>` |

---

## 📊 Documentation Map

```
Getting Started
    ↓
    SETUP.md (Installation & Configuration)
    ↓
    ├─→ Run: npm run dev
    └─→ Explore: http://localhost:5173
    
    ↓

Understanding the Code
    ↓
    PROJECT_STRUCTURE.md (How files are organized)
    ↓
    API_INTEGRATION.md (How API calls work)
    ↓
    AUTHENTICATION_SETUP.md (How auth works)
    
    ↓

Daily Development
    ↓
    QUICK_REFERENCE.md (Common tasks)
    ↓
    Edit src/ files
    ↓
    Changes auto-reload
```

---

## ❓ Quick Answers

### "How do I start?"
→ Read [SETUP.md](./SETUP.md) and run `npm run dev`

### "How does authentication work?"
→ Read [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)

### "How do I add a new page?"
→ Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)

### "Where are the API endpoints defined?"
→ See `src/config/api.ts` and [API_INTEGRATION.md](./API_INTEGRATION.md)

### "How do I make an API call?"
→ Use `authService` or check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)

### "What files did you create?"
→ See [INSTALLATION_COMPLETE.md](./INSTALLATION_COMPLETE.md)

### "Where's the API documentation?"
→ Check [CLAUDE_FRONTEND_INTEGRATION.md](./CLAUDE_FRONTEND_INTEGRATION.md)

---

## 🎯 Learning Path

### Beginner (0-2 hours)
1. [SETUP.md](./SETUP.md) - Get running locally
2. [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Learn common patterns
3. Try: Register → Login → View Dashboard

### Intermediate (2-4 hours)
1. [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) - Understand auth flow
2. [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Know how code is organized
3. Try: Add a new page component

### Advanced (4+ hours)
1. [API_INTEGRATION.md](./API_INTEGRATION.md) - Master API layer
2. React Query docs - Advanced caching patterns
3. Try: Add new API endpoints and pages

---

## 📞 Support

### Having Issues?

**API Connection Problems?**
→ Check backend is running on `http://localhost:8000`
→ See Troubleshooting in [SETUP.md](./SETUP.md)

**Authentication Issues?**
→ See Troubleshooting in [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)

**Styling Issues?**
→ Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) → Tailwind CSS section
→ Visit [Tailwind Docs](https://tailwindcss.com/)

**Can't find something?**
→ Use browser's Find feature (Ctrl+F or Cmd+F)
→ Check [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)

---

## 📈 What's Implemented

✅ JWT authentication with automatic refresh  
✅ React Query for efficient API caching  
✅ Protected routes with auth checks  
✅ User registration and login  
✅ User profile dashboard  
✅ TypeScript for type safety  
✅ Tailwind CSS for responsive design  
✅ Axios interceptors for token management  
✅ Error handling and validation  
✅ Environment variable configuration  

---

## 🚀 Next Steps

1. **Read** [SETUP.md](./SETUP.md)
2. **Install** with `npm install`
3. **Configure** `.env` file
4. **Run** with `npm run dev`
5. **Test** by registering/logging in
6. **Explore** the codebase
7. **Start building** your features!

---

## 📝 File Reference

| File | Purpose | Read Time |
|------|---------|-----------|
| **SETUP.md** | Installation & configuration | 10-15 min |
| **AUTHENTICATION_SETUP.md** | Auth system deep dive | 20-30 min |
| **QUICK_REFERENCE.md** | Common code patterns | 5-10 min |
| **PROJECT_STRUCTURE.md** | Code organization | 15 min |
| **API_INTEGRATION.md** | API layer details | 10-15 min |
| **INSTALLATION_COMPLETE.md** | Setup summary | 5 min |
| **CLAUDE_FRONTEND_INTEGRATION.md** | Backend API spec | 15 min |

---

## 🎓 Additional Resources

- [React Documentation](https://react.dev)
- [React Router Guide](https://reactrouter.com/)
- [React Query Docs](https://tanstack.com/query/latest)
- [Axios Docs](https://axios-http.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [Vite Guide](https://vitejs.dev/)

---

**Start with [SETUP.md](./SETUP.md) →**

*Updated: March 2, 2026*
