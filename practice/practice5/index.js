import express from "express";
import fs from "fs";
import path from "path";
import * as sass from "sass";

const app = express();

app.set("view engine", "pug");
app.set("views", path.join(import.meta.dirname, "views"));
app.locals.basedir = path.join(import.meta.dirname, "views"); // Base dir for Pug absolute includes

app.use(express.static(path.resolve(import.meta.dirname, "../common")));

app.get("/css/*path.css", (req, res, next) => {
  const relativePath = req.params.path.join("/");
  const scssPath = path.join(
    import.meta.dirname,
    "scss",
    relativePath + ".scss",
  );

  if (fs.existsSync(scssPath)) {
    try {
      const result = sass.compile(scssPath);
      res.type("text/css").send(result.css);
      return;
    } catch (err) {
      return next(err); // Passes Sass syntax errors to Express error handler
    }
  }

  next(); // Fall back to static files
});

app.use((req, res, next) => {
  res.locals.currentPath = req.baseUrl + req.path;
  next();
});

app.get("/{*path}", (req, res, next) => {
  const relativePath = req.params.path?.join("/") ?? "";

  if (
    fs.existsSync(
      path.join(import.meta.dirname, "views/pages", relativePath + ".pug"),
    )
  ) {
    res.render("pages/" + relativePath);
    return;
  } else if (
    fs.existsSync(
      path.join(import.meta.dirname, "views/pages", relativePath, "index.pug"),
    )
  ) {
    res.render(path.join("pages", relativePath, "index"));
    return;
  }

  next(); // Fall back to static files
});

app.listen(3000);
