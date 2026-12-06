FROM mcr.microsoft.com/devcontainers/typescript-node:26

# Install Opencode CLI  
RUN curl -fsSL https://opencode.ai/install | bash \
    && install -m 0755 /root/.opencode/bin/opencode /usr/local/bin/opencode \
    && opencode --version

USER root