// 待办应用脚本入口（任务保存在浏览器 localStorage，刷新后仍存在）

/**
 * 等整个 HTML 解析完再执行，避免找不到页面上的元素
 */
document.addEventListener("DOMContentLoaded", function () {
  // localStorage 里存的键名（换一个字符串就相当于换一个「存档」）
  var STORAGE_KEY = "todo-app-tasks";

  var inputEl = document.getElementById("todo-input");
  var addBtn = document.getElementById("add-btn");
  var listEl = document.getElementById("todo-list");

  /**
   * 根据当前页面上的列表，把所有任务写成 JSON 存进 localStorage
   * 每条记录：{ text: 文字, done: 是否勾选完成 }
   */
  function saveTodos() {
    var rows = [];
    var items = listEl.querySelectorAll(".todo-item");
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var textSpan = li.querySelector(".todo-text");
      var checkEl = li.querySelector(".todo-check");
      if (!textSpan || !checkEl) {
        continue;
      }
      rows.push({
        text: textSpan.textContent,
        done: checkEl.checked,
      });
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
  }

  /**
   * 往页面追加一行任务（添加新任务、以及刷新后恢复列表都会用到）
   * @param {string} text - 任务文字
   * @param {boolean} done - 是否已完成（恢复存档时用）
   */
  function appendTodoRow(text, done) {
    var item = document.createElement("li");
    item.className = "todo-item";

    var checkEl = document.createElement("input");
    checkEl.type = "checkbox";
    checkEl.className = "todo-check";
    checkEl.setAttribute("aria-label", "标记任务完成");
    checkEl.checked = !!done;

    var textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = text;

    // 恢复或初次渲染时，若本来就是已完成，要加上删除线样式
    if (checkEl.checked) {
      textSpan.classList.add("is-done");
    }

    // 勾选状态变化：更新样式，并写回 localStorage
    checkEl.addEventListener("change", function () {
      if (checkEl.checked) {
        textSpan.classList.add("is-done");
      } else {
        textSpan.classList.remove("is-done");
      }
      saveTodos();
    });

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "删除";
    delBtn.setAttribute("aria-label", "删除这条任务");

    delBtn.addEventListener("click", function () {
      item.remove();
      saveTodos();
    });

    item.appendChild(checkEl);
    item.appendChild(textSpan);
    item.appendChild(delBtn);

    listEl.appendChild(item);
  }

  /**
   * 打开页面时：从 localStorage 读出 JSON，逐条恢复到列表
   */
  function loadTodos() {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    var rows;
    try {
      rows = JSON.parse(raw);
    } catch (e) {
      // 数据坏了就忽略，避免整页脚本报错
      return;
    }

    if (!Array.isArray(rows)) {
      return;
    }

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || typeof row.text !== "string") {
        continue;
      }
      appendTodoRow(row.text, !!row.done);
    }
  }

  /**
   * 读取输入框内容，非空则新增一条列表项，并清空输入框
   */
  function addTask() {
    var text = inputEl.value.trim();
    if (text === "") {
      return;
    }

    appendTodoRow(text, false);
    saveTodos();

    inputEl.value = "";
    inputEl.focus();
  }

  // 先恢复上次保存的列表，再绑定「添加」按钮
  loadTodos();
  addBtn.addEventListener("click", addTask);
});
