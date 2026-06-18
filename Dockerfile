# ============================================================
# Stage 1: Build
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# 复制依赖配置
COPY package.json package-lock.json* ./

# 安装依赖
RUN npm ci --only=production=false

# 复制源码
COPY . .

# 构建生产包
RUN npm run build

# ============================================================
# Stage 2: Production
# ============================================================
FROM nginx:1.27-alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
