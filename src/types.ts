/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BaseFile {
  name: string;
  type: 'file' | 'directory';
}

export interface TextFile extends BaseFile {
  type: 'file';
  content: string;
}

export interface Directory extends BaseFile {
  type: 'directory';
  children: { [key: string]: FileSystemNode };
}

export type FileSystemNode = TextFile | Directory;

export interface Project {
  slug: string;
  name: string;
  description: string;
  tech: string[];
  link?: string;
  github?: string;
  duration?: string;
  details: string[];
}

export interface Experience {
  role: string;
  company: string;
  duration: string;
  details: string[];
}

export interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system' | 'ascii' | 'info';
  text: string;
  isHtml?: boolean;
}

export interface ThemeConfig {
  id: string;
  name: string;
  className: string;
  primaryColor: string;
  description: string;
}
