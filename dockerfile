#name of the container
FROM node:20-alpine as frontend-builder

#source -> destination
COPY ./frontend /app

#working directory
WORKDIR /app

#to install node modules as node_modules in .dockerignore as not in the image
RUN npm install

#command for the "dist" folder
RUN npm run build 

#build backend
from node:20-alpine

#seperate container for backend named as app
COPY ./backend /app

RUN npm install

#from the container named as "frontend-builder" copy the dist folder to public folder of backend
COPY --from=frontend-builder /app/dist /app/public

#running the backend
CMD ["node" , "server.js"]