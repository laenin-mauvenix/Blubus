FROM cgr.dev/chainguard/node:latest-dev AS dependencies
USER root
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM cgr.dev/chainguard/node:latest AS node-runtime

FROM scratch
ENV NODE_ENV=production
WORKDIR /app
COPY --from=node-runtime /usr/bin/node /usr/bin/node
COPY --from=node-runtime /usr/lib /usr/lib
COPY --from=node-runtime /lib64/ld-linux-x86-64.so.2 /lib64/ld-linux-x86-64.so.2
COPY --from=node-runtime /etc/ssl/certs /etc/ssl/certs
COPY --from=node-runtime /etc/passwd /etc/passwd
COPY --from=node-runtime /etc/group /etc/group
RUN ["/usr/bin/node", "-e", "require('fs').rmSync('/usr/lib/node_modules',{recursive:true,force:true})"]
COPY --from=dependencies --chown=65532:65532 /app/node_modules /app/node_modules
COPY --chown=65532:65532 . /app
USER 65532:65532
EXPOSE 3001
ENTRYPOINT ["/usr/bin/node"]
CMD ["index.js"]




