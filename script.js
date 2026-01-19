// 笔记管理类
class KnowledgeBase {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('knowledgeNotes')) || [];
        this.currentNoteId = null;
        this.tags = [];
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderNotesList();
        this.updateStats();
        
        // 加载示例数据（如果没有笔记）
        if (this.notes.length === 0) {
            this.loadSampleData();
        }
    }
    
    bindEvents() {
        // 新建笔记
        document.getElementById('newNoteBtn').addEventListener('click', () => this.createNewNote());
        
        // 保存笔记
        document.getElementById('saveNoteBtn').addEventListener('click', () => this.saveCurrentNote());
        
        // 删除笔记
        document.getElementById('deleteNoteBtn').addEventListener('click', () => this.deleteCurrentNote());
        
        // 搜索功能
        document.getElementById('searchBtn').addEventListener('click', () => this.searchNotes());
        document.getElementById('searchInput').addEventListener('keyup', (e) => {
            if (e.key === 'Enter') this.searchNotes();
        });
        
        // 实时预览
        document.getElementById('noteContent').addEventListener('input', (e) => {
            this.updatePreview(e.target.value);
        });
        
        // 添加标签
        document.getElementById('addTagBtn').addEventListener('click', () => this.addTag());
        document.getElementById('tagInput').addEventListener('keyup', (e) => {
            if (e.key === 'Enter') this.addTag();
        });
        
        // 编辑器工具
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.formatText(e.target.closest('.tool-btn').dataset.format);
            });
        });
    }
    
    // 创建新笔记
    createNewNote() {
        this.currentNoteId = Date.now().toString();
        
        // 清空编辑器
        document.getElementById('noteTitle').value = '';
        document.getElementById('noteContent').value = '';
        document.getElementById('previewContent').innerHTML = '';
        document.getElementById('tagsList').innerHTML = '';
        this.tags = [];
        
        // 聚焦到标题
        document.getElementById('noteTitle').focus();
        
        // 更新活动状态
        this.updateActiveNote();
    }
    
    // 加载笔记
    loadNote(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (!note) return;
        
        this.currentNoteId = noteId;
        
        // 填充编辑器
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('noteContent').value = note.content;
        
        // 加载标签
        this.tags = note.tags || [];
        this.renderTags();
        
        // 更新预览
        this.updatePreview(note.content);
        
        // 更新活动状态
        this.updateActiveNote();
    }
    
    // 保存笔记
    saveCurrentNote() {
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();
        
        if (!title) {
            alert('请填写笔记标题');
            return;
        }
        
        const now = new Date();
        const noteData = {
            id: this.currentNoteId || Date.now().toString(),
            title: title,
            content: content,
            tags: this.tags,
            createdAt: this.currentNoteId ? this.getNote(this.currentNoteId)?.createdAt || now.toISOString() : now.toISOString(),
            updatedAt: now.toISOString(),
            preview: content.substring(0, 150) + '...'
        };
        
        // 更新或添加笔记
        const existingIndex = this.notes.findIndex(n => n.id === noteData.id);
        if (existingIndex >= 0) {
            this.notes[existingIndex] = noteData;
        } else {
            this.notes.unshift(noteData);
        }
        
        this.saveToStorage();
        this.renderNotesList();
        this.updateStats();
        
        // 如果这是新笔记，设置当前ID
        if (!this.currentNoteId) {
            this.currentNoteId = noteData.id;
            this.updateActiveNote();
        }
        
        alert('笔记已保存！');
    }
    
    // 删除当前笔记
    deleteCurrentNote() {
        if (!this.currentNoteId) return;
        
        if (confirm('确定要删除这篇笔记吗？')) {
            this.notes = this.notes.filter(n => n.id !== this.currentNoteId);
            this.saveToStorage();
            this.renderNotesList();
            this.updateStats();
            
            // 清空编辑器
            this.createNewNote();
        }
    }
    
    // 搜索笔记
    searchNotes() {
        const query = document.getElementById('searchInput').value.toLowerCase().trim();
        
        if (!query) {
            this.renderNotesList();
            return;
        }
        
        const filteredNotes = this.notes.filter(note => 
            note.title.toLowerCase().includes(query) ||
            note.content.toLowerCase().includes(query) ||
            (note.tags && note.tags.some(tag => tag.toLowerCase().includes(query)))
        );
        
        this.renderNotesList(filteredNotes);
    }
    
    // 添加标签
    addTag() {
        const tagInput = document.getElementById('tagInput');
        const tag = tagInput.value.trim();
        
        if (tag && !this.tags.includes(tag)) {
            this.tags.push(tag);
            this.renderTags();
            tagInput.value = '';
        }
    }
    
    // 渲染标签
    renderTags() {
        const tagsList = document.getElementById('tagsList');
        tagsList.innerHTML = '';
        
        this.tags.forEach(tag => {
            const tagElement = document.createElement('div');
            tagElement.className = 'tag';
            tagElement.innerHTML = `
                ${tag}
                <span class="tag-remove" data-tag="${tag}">&times;</span>
            `;
            tagsList.appendChild(tagElement);
        });
        
        // 绑定删除标签事件
        tagsList.querySelectorAll('.tag-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tagToRemove = e.target.dataset.tag;
                this.tags = this.tags.filter(t => t !== tagToRemove);
                this.renderTags();
            });
        });
    }
    
    // 格式化文本
    formatText(format) {
        const textarea = document.getElementById('noteContent');
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        
        let formattedText = '';
        const beforeText = textarea.value.substring(0, start);
        const afterText = textarea.value.substring(end);
        
        switch(format) {
            case 'bold':
                formattedText = `**${selectedText}**`;
                break;
            case 'italic':
                formattedText = `*${selectedText}*`;
                break;
            case 'h2':
                formattedText = `\n## ${selectedText}\n`;
                break;
            case 'code':
                formattedText = `\`${selectedText}\``;
                break;
            case 'list':
                formattedText = `\n- ${selectedText}\n`;
                break;
        }
        
        textarea.value = beforeText + formattedText + afterText;
        textarea.focus();
        
        // 更新预览
        this.updatePreview(textarea.value);
    }
    
    // 更新预览
    updatePreview(content) {
        const preview = document.getElementById('previewContent');
        preview.innerHTML = marked.parse(content || '');
    }
    
    // 渲染笔记列表
    renderNotesList(notesToShow = null) {
        const notes = notesToShow || this.notes;
        const notesList = document.getElementById('notesList');
        
        if (notes.length === 0) {
            notesList.innerHTML = `
                <div class="loading">
                    <i class="fas fa-sticky-note"></i>
                    <p>暂无笔记</p>
                </div>
            `;
            return;
        }
        
        notesList.innerHTML = notes.map(note => `
            <div class="note-item ${note.id === this.currentNoteId ? 'active' : ''}" data-id="${note.id}">
                <h3>${this.escapeHtml(note.title)}</h3>
                <div class="note-date">
                    ${new Date(note.updatedAt).toLocaleDateString('zh-CN')}
                </div>
                <div class="note-preview">${this.escapeHtml(note.preview || note.content.substring(0, 100))}</div>
                ${note.tags && note.tags.length > 0 ? 
                    `<div class="note-tags">${note.tags.map(tag => `<span class="mini-tag">${tag}</span>`).join('')}</div>` : 
                    ''}
            </div>
        `).join('');
        
        // 绑定点击事件
        notesList.querySelectorAll('.note-item').forEach(item => {
            item.addEventListener('click', () => {
                const noteId = item.dataset.id;
                this.loadNote(noteId);
            });
        });
    }
    
    // 更新活动笔记状态
    updateActiveNote() {
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.id === this.currentNoteId) {
                item.classList.add('active');
            }
        });
    }
    
    // 更新统计信息
    updateStats() {
        document.getElementById('totalNotes').textContent = this.notes.length;
        
        if (this.notes.length > 0) {
            const latestNote = this.notes.reduce((latest, note) => 
                new Date(note.updatedAt) > new Date(latest.updatedAt) ? note : latest
            );
            document.getElementById('lastUpdated').textContent = 
                new Date(latestNote.updatedAt).toLocaleString('zh-CN');
        }
    }
    
    // 获取笔记
    getNote(id) {
        return this.notes.find(n => n.id === id);
    }
    
    // 保存到本地存储
    saveToStorage() {
        localStorage.setItem('knowledgeNotes', JSON.stringify(this.notes));
    }
    
    // 加载示例数据
    loadSampleData() {
        const sampleNotes = [
            {
                id: '1',
                title: 'Markdown语法指南',
                content: `# Markdown 语法指南

## 标题
# 一级标题
## 二级标题
### 三级标题

## 文本格式
**粗体文本**
*斜体文本*
~~删除线~~

## 列表
- 无序列表项 1
- 无序列表项 2

1. 有序列表项 1
2. 有序列表项 2

## 代码
\`单行代码\`

\`\`\`javascript
// 代码块
function hello() {
    console.log('Hello World!');
}
\`\`\`

## 链接和图片
[链接文字](https://example.com)
![图片描述](https://example.com/image.jpg)

## 引用
> 这里是引用内容`,
                tags: ['Markdown', '教程'],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                preview: 'Markdown 语法指南，包含标题、文本格式、列表、代码等基本语法...'
            },
            {
                id: '2',
                title: 'Git常用命令',
                content: `# Git 常用命令

## 基本配置
\`\`\`bash
# 设置用户名
git config --global user.name "你的名字"

# 设置邮箱
git config --global user.email "你的邮箱"
\`\`\`

## 创建与克隆
\`\`\`bash
# 初始化新仓库
git init

# 克隆远程仓库
git clone https://github.com/username/repo.git
\`\`\`

## 添加与提交
\`\`\`bash
# 添加文件到暂存区
git add filename
git add .  # 添加所有文件

# 提交更改
git commit -m "提交说明"
\`\`\`

## 分支管理
\`\`\`bash
# 查看分支
git branch

# 创建新分支
git branch branch-name

# 切换分支
git checkout branch-name

# 合并分支
git merge branch-name
\`\`\`
`,
                tags: ['Git', '版本控制', '开发工具'],
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                updatedAt: new Date(Date.now() - 86400000).toISOString(),
                preview: 'Git常用命令整理，包含配置、创建、提交、分支管理等...'
            }
        ];
        
        this.notes = sampleNotes;
        this.saveToStorage();
        this.renderNotesList();
        
        // 加载第一个示例笔记
        setTimeout(() => {
            this.loadNote('1');
        }, 100);
    }
    
    // HTML转义
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new KnowledgeBase();
});