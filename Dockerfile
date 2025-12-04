# 1️⃣ Use official Node image from Docker Hub
FROM node:18

# 2️⃣ Create a working directory inside container
WORKDIR /app

# 3️⃣ Copy only package.json and package-lock.json first (for caching)
COPY package*.json ./

# 4️⃣ Install dependencies inside container
RUN npm install

# 5️⃣ Copy remaining source code to /app
COPY . .

# 6️⃣ Expose port (same as your Express app)
EXPOSE 5000

# 7️⃣ Start your application
CMD ["npm", "start"]
