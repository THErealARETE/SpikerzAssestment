FROM cypress/included:13.17.0

WORKDIR /app

COPY package*.json ./
RUN npm ci --ignore-scripts

COPY tsconfig.json tsconfig.server.json cypress.config.ts ./
COPY cypress/ ./cypress/
COPY src/ ./src/

RUN npm run build

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost:3000/health || exit 1

EXPOSE 3000

ENTRYPOINT ["node"]
CMD ["dist/server.js"]
