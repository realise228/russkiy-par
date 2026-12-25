FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN mkdir -p data && npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/src/lib/schema.sql ./src/lib/schema.sql
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]

ENV TURSO_DATABASE_URL=libsql://russkiy-par-realise228.aws-eu-west-1.turso.io
ENV TURSO_AUTH_TOKEN=eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTgxOTM0MjEsImlkIjoiMDFhMmFjYWMtMjQwMS03NTliLWFlZTktOGVjOTg2MDZkYmMxIiwia2lkIjoidVlMdXpWTnJaZmpiRUpxVDA3UUlrYUM3Wndtb2RJVDhXWWc1cnRGWWEyUSIsInJpZCI6IjMxZWE5Nzg2LTNlN2MtNGE4Mi04NWIzLWRiZmM1N2RhMGZlNyJ9.jToJMPHJdUVhaxknhdvHdszBMOpXPl-ru1diZoqyhK-xLo4zD0f70QqSyk5TgynPWPJ0qKvaIfTPZ_4hrdvaAw
ENV ADMIN_EMAIL=admin@example.com
ENV ADMIN_PASSWORD=CHANGE_ME_PASSWORD
