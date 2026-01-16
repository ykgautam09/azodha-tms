# Task Management App

## Description
This web app creates REST APIs to create/manage tasks and synchronises thm to todoist web app. 

## Project setup

```bash
$ npm install
```

- Generate a API TOKEN from https://app.todoist.com/ and replace TOKEN in local .env file
- Update Postgres conntection string of DB instance in .env file


```bash
# run migrations
$ npm run migrate

# development
$ npm run start
```


## Usages
Navigate to http://localhost:3000/api to start interacting with running application
