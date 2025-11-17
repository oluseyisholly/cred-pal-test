FROM node:16.16

WORKDIR /be

COPY package.json /be
COPY . .

RUN npm install

RUN npm run build

EXPOSE 8080

CMD [ "npm", "start" ]
