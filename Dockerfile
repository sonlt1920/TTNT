FROM node:24-alpine AS xay_giao_dien
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ ./backend/
COPY --from=xay_giao_dien /app/frontend/dist ./frontend/dist
ENV HOST=0.0.0.0
ENV PORT=5000
ENV FLASK_DEBUG=0
EXPOSE 5000
CMD ["python", "backend/app.py"]
